<?php
/**
 * Projects REST API
 * Routes:
 *   GET    /server/api/projects.php          → list all projects (with visit counts)
 *   GET    /server/api/projects.php?id=X     → single project
 *   POST   /server/api/projects.php          → create project
 *   PUT    /server/api/projects.php          → update project
 *   DELETE /server/api/projects.php          → delete project
 */

require_once __DIR__ . '/../../server/config/cors.php';
require_once __DIR__ . '/../../db.php';

header('Content-Type: application/json; charset=utf-8');

// ── Helper ────────────────────────────────────────────────────────────────────
function jsonResponse(mixed $data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function slugify(string $text): string
{
    $text = mb_strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9\s-]/', '', $text);
    $text = preg_replace('/[\s-]+/', '-', $text);
    return trim($text, '-');
}

function uniqueSlug(PDO $pdo, string $base): string
{
    $slug      = $base;
    $counter   = 1;
    $stmt      = $pdo->prepare('SELECT id FROM projects WHERE slug = :slug LIMIT 1');
    while (true) {
        $stmt->execute([':slug' => $slug]);
        if (!$stmt->fetch()) {
            break;
        }
        $slug = $base . '-' . $counter++;
    }
    return $slug;
}

function bodyJson(): array
{
    $raw = file_get_contents('php://input');
    if (empty($raw)) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

// ── Routing ───────────────────────────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];

// ── GET ───────────────────────────────────────────────────────────────────────
if ($method === 'GET') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;

    if ($id) {
        // Single project
        $stmt = $pdo->prepare(
            'SELECT p.*,
                    COUNT(a.id)                 AS visit_count,
                    COUNT(DISTINCT a.visitor_id) AS unique_visitors
             FROM   projects p
             LEFT JOIN analytics a ON a.project_id = p.id
             WHERE  p.id = :id
             GROUP BY p.id'
        );
        $stmt->execute([':id' => $id]);
        $project = $stmt->fetch();
        if (!$project) {
            jsonResponse(['error' => 'Project not found'], 404);
        }
        // Decode JSON for convenience
        $project['page_json'] = json_decode($project['page_json'], true) ?? [];
        jsonResponse($project);
    }

    // All projects
    $stmt = $pdo->query(
        'SELECT p.id, p.user_id, p.name, p.slug, p.status, p.created_at, p.updated_at,
                COUNT(a.id)                  AS visit_count,
                COUNT(DISTINCT a.visitor_id) AS unique_visitors
         FROM   projects p
         LEFT JOIN analytics a ON a.project_id = p.id
         GROUP BY p.id
         ORDER BY p.updated_at DESC'
    );
    jsonResponse($stmt->fetchAll());
}

// ── POST (create) ─────────────────────────────────────────────────────────────
if ($method === 'POST') {
    $body = bodyJson();

    $name = trim($body['name'] ?? '');
    if ($name === '') {
        jsonResponse(['error' => 'name is required'], 422);
    }

    $userId   = (int)($body['user_id'] ?? 1);   // default to seed user; replace with auth
    $slug     = uniqueSlug($pdo, slugify($name));
    $pageJson = isset($body['page_json'])
        ? json_encode($body['page_json'])
        : '[]';

    $stmt = $pdo->prepare(
        'INSERT INTO projects (user_id, name, slug, status, page_json)
         VALUES (:user_id, :name, :slug, :status, :page_json)'
    );
    $stmt->execute([
        ':user_id'   => $userId,
        ':name'      => $name,
        ':slug'      => $slug,
        ':status'    => 'draft',
        ':page_json' => $pageJson,
    ]);
    $newId = (int)$pdo->lastInsertId();

    $row = $pdo->prepare('SELECT * FROM projects WHERE id = :id');
    $row->execute([':id' => $newId]);
    $project = $row->fetch();
    $project['page_json'] = json_decode($project['page_json'], true) ?? [];

    jsonResponse($project, 201);
}

// ── PUT (update) ──────────────────────────────────────────────────────────────
if ($method === 'PUT') {
    $body = bodyJson();

    $id = (int)($body['id'] ?? $_GET['id'] ?? 0);
    if (!$id) {
        jsonResponse(['error' => 'id is required'], 422);
    }

    // Fetch existing
    $existing = $pdo->prepare('SELECT * FROM projects WHERE id = :id');
    $existing->execute([':id' => $id]);
    $project = $existing->fetch();
    if (!$project) {
        jsonResponse(['error' => 'Project not found'], 404);
    }

    $name     = trim($body['name']   ?? $project['name']);
    $status   = $body['status']       ?? $project['status'];
    $pageJson = isset($body['page_json'])
        ? (is_string($body['page_json']) ? $body['page_json'] : json_encode($body['page_json']))
        : $project['page_json'];

    // Validate status
    if (!in_array($status, ['draft', 'published'], true)) {
        jsonResponse(['error' => 'status must be draft or published'], 422);
    }

    $stmt = $pdo->prepare(
        'UPDATE projects
         SET    name      = :name,
                status    = :status,
                page_json = :page_json
         WHERE  id        = :id'
    );
    $stmt->execute([
        ':name'      => $name,
        ':status'    => $status,
        ':page_json' => $pageJson,
        ':id'        => $id,
    ]);

    $row = $pdo->prepare('SELECT * FROM projects WHERE id = :id');
    $row->execute([':id' => $id]);
    $updated = $row->fetch();
    $updated['page_json'] = json_decode($updated['page_json'], true) ?? [];

    jsonResponse($updated);
}

// ── DELETE ────────────────────────────────────────────────────────────────────
if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? bodyJson()['id'] ?? 0);
    if (!$id) {
        jsonResponse(['error' => 'id is required'], 422);
    }

    $stmt = $pdo->prepare('SELECT id FROM projects WHERE id = :id');
    $stmt->execute([':id' => $id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Project not found'], 404);
    }

    $pdo->prepare('DELETE FROM projects WHERE id = :id')->execute([':id' => $id]);
    jsonResponse(['success' => true, 'deleted_id' => $id]);
}

jsonResponse(['error' => 'Method not allowed'], 405);
