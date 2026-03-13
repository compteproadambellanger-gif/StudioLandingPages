<?php
/**
 * Analytics API
 *
 * POST /server/api/analytics.php
 *   Body JSON: { "project_id": 1, "visitor_id": "optional-uuid", "referrer": "...", "user_agent": "..." }
 *   Records a visit. Sets visitor_id cookie if not already set. Returns the recorded row.
 *
 * GET /server/api/analytics.php?project_id=1
 *   Returns: { total_visits, unique_visitors, visits_by_day[] } for last 30 days.
 */

require_once __DIR__ . '/../../server/config/cors.php';
require_once __DIR__ . '/../../db.php';

header('Content-Type: application/json; charset=utf-8');

// ── Visitor ID ────────────────────────────────────────────────────────────────
function resolveVisitorId(): string
{
    $cookieName = 'slp_visitor';

    if (!empty($_COOKIE[$cookieName])) {
        $vid = preg_replace('/[^a-f0-9\-]/', '', $_COOKIE[$cookieName]);
        if (strlen($vid) >= 32) {
            return $vid;
        }
    }

    // Generate a new UUID v4
    $vid = sprintf(
        '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand(0, 0xffff), mt_rand(0, 0xffff),
        mt_rand(0, 0xffff),
        mt_rand(0, 0x0fff) | 0x4000,
        mt_rand(0, 0x3fff) | 0x8000,
        mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
    );

    setcookie(
        $cookieName,
        $vid,
        [
            'expires'  => time() + 60 * 60 * 24 * 30,
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]
    );

    return $vid;
}

function hashIp(string $ip): string
{
    // One-way hash — never store raw IP addresses
    return hash('sha256', $ip . 'slp_salt_2024');
}

function recordVisit(PDO $pdo, int $projectId, string $visitorId, string $referrer, string $userAgent): void
{
    $ipRaw  = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $ipHash = hashIp($ipRaw);

    $stmt = $pdo->prepare(
        'INSERT INTO analytics (project_id, visitor_id, ip_hash, referrer, user_agent)
         VALUES (:project_id, :visitor_id, :ip_hash, :referrer, :user_agent)'
    );
    $stmt->execute([
        ':project_id' => $projectId,
        ':visitor_id' => $visitorId,
        ':ip_hash'    => $ipHash,
        ':referrer'   => mb_substr($referrer,  0, 2048),
        ':user_agent' => mb_substr($userAgent, 0, 512),
    ]);
}

// ── Routing ───────────────────────────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];

// ── POST — record visit ───────────────────────────────────────────────────────
if ($method === 'POST') {
    $body      = json_decode(file_get_contents('php://input'), true) ?? [];
    $projectId = (int)($body['project_id'] ?? 0);

    if (!$projectId) {
        http_response_code(422);
        echo json_encode(['error' => 'project_id is required']);
        exit;
    }

    // Verify project exists
    $check = $pdo->prepare('SELECT id FROM projects WHERE id = :id');
    $check->execute([':id' => $projectId]);
    if (!$check->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Project not found']);
        exit;
    }

    $visitorId = resolveVisitorId();
    $referrer  = $body['referrer']   ?? ($_SERVER['HTTP_REFERER']      ?? '');
    $userAgent = $body['user_agent'] ?? ($_SERVER['HTTP_USER_AGENT']   ?? '');

    recordVisit($pdo, $projectId, $visitorId, $referrer, $userAgent);

    http_response_code(201);
    echo json_encode([
        'success'    => true,
        'visitor_id' => $visitorId,
    ]);
    exit;
}

// ── GET — stats ───────────────────────────────────────────────────────────────
if ($method === 'GET') {
    $projectId = (int)($_GET['project_id'] ?? 0);

    if (!$projectId) {
        http_response_code(422);
        echo json_encode(['error' => 'project_id is required']);
        exit;
    }

    // Verify project exists
    $check = $pdo->prepare('SELECT id FROM projects WHERE id = :id');
    $check->execute([':id' => $projectId]);
    if (!$check->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Project not found']);
        exit;
    }

    // Total visits & unique visitors (all time)
    $totals = $pdo->prepare(
        'SELECT COUNT(*)                  AS total_visits,
                COUNT(DISTINCT visitor_id) AS unique_visitors
         FROM   analytics
         WHERE  project_id = :pid'
    );
    $totals->execute([':pid' => $projectId]);
    $totalsRow = $totals->fetch();

    // Visits per day — last 30 days
    $daily = $pdo->prepare(
        'SELECT DATE(created_at)           AS visit_date,
                COUNT(*)                   AS visits,
                COUNT(DISTINCT visitor_id) AS unique_visitors
         FROM   analytics
         WHERE  project_id = :pid
           AND  created_at >= NOW() - INTERVAL 30 DAY
         GROUP  BY DATE(created_at)
         ORDER  BY visit_date ASC'
    );
    $daily->execute([':pid' => $projectId]);
    $byDay = $daily->fetchAll();

    // Last 5 referrers
    $refs = $pdo->prepare(
        'SELECT referrer, COUNT(*) AS cnt
         FROM   analytics
         WHERE  project_id = :pid
           AND  referrer   != ""
         GROUP  BY referrer
         ORDER  BY cnt DESC
         LIMIT  10'
    );
    $refs->execute([':pid' => $projectId]);
    $referrers = $refs->fetchAll();

    http_response_code(200);
    echo json_encode([
        'project_id'      => $projectId,
        'total_visits'    => (int)$totalsRow['total_visits'],
        'unique_visitors' => (int)$totalsRow['unique_visitors'],
        'visits_by_day'   => array_map(static function (array $row): array {
            return [
                'date'            => $row['visit_date'],
                'visits'          => (int)$row['visits'],
                'unique_visitors' => (int)$row['unique_visitors'],
            ];
        }, $byDay),
        'top_referrers'   => array_map(static function (array $row): array {
            return [
                'referrer' => $row['referrer'],
                'count'    => (int)$row['cnt'],
            ];
        }, $referrers),
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
