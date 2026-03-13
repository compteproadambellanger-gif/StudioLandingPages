<?php
/**
 * Tracking Pixel
 * GET /server/api/tracking-pixel.php?pid=<project_id>
 *
 * Records an analytics visit and returns a 1×1 transparent GIF.
 * Sets a visitor_id cookie (httpOnly, 30 days).
 */

// No CORS needed for image requests from third-party pages,
// but we include it anyway so it works in the studio preview.
require_once __DIR__ . '/../../server/config/cors.php';
require_once __DIR__ . '/../../db.php';

// ── Resolve / create visitor cookie ──────────────────────────────────────────
function resolveVisitorId(): string
{
    $cookieName = 'slp_visitor';

    if (!empty($_COOKIE[$cookieName])) {
        $vid = preg_replace('/[^a-f0-9\-]/', '', $_COOKIE[$cookieName]);
        if (strlen($vid) >= 32) {
            return $vid;
        }
    }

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

// ── Record the visit ──────────────────────────────────────────────────────────
$projectId = (int)($_GET['pid'] ?? 0);

if ($projectId > 0) {
    try {
        // Verify project exists before inserting
        $check = $pdo->prepare('SELECT id FROM projects WHERE id = :id LIMIT 1');
        $check->execute([':id' => $projectId]);

        if ($check->fetch()) {
            $visitorId = resolveVisitorId();
            $ipRaw     = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
            $ipHash    = hash('sha256', $ipRaw . 'slp_salt_2024');
            $referrer  = mb_substr($_SERVER['HTTP_REFERER']    ?? '', 0, 2048);
            $userAgent = mb_substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 512);

            $stmt = $pdo->prepare(
                'INSERT INTO analytics (project_id, visitor_id, ip_hash, referrer, user_agent)
                 VALUES (:project_id, :visitor_id, :ip_hash, :referrer, :user_agent)'
            );
            $stmt->execute([
                ':project_id' => $projectId,
                ':visitor_id' => $visitorId,
                ':ip_hash'    => $ipHash,
                ':referrer'   => $referrer,
                ':user_agent' => $userAgent,
            ]);
        }
    } catch (Throwable $e) {
        // Silently swallow errors — never break the page for analytics
        error_log('Tracking pixel error: ' . $e->getMessage());
    }
}

// ── Output 1×1 transparent GIF ────────────────────────────────────────────────
// Prevent caching
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');
header('Content-Type: image/gif');
header('Content-Length: 43');

// Minimal 1×1 transparent GIF (43 bytes, GIF89a standard)
echo "\x47\x49\x46\x38\x39\x61"   // GIF89a
   . "\x01\x00\x01\x00"            // width=1, height=1
   . "\x80\x00\x00"                // packed, bgIndex=0, aspect=0
   . "\xff\xff\xff"                 // color 0: white (transparent)
   . "\x00\x00\x00"                 // color 1: black (unused)
   . "\x21\xf9\x04"                // graphic control extension
   . "\x01\x00\x00\x00\x00"        // transparent color index 0, delay 0
   . "\x2c\x00\x00\x00\x00"        // image descriptor
   . "\x01\x00\x01\x00\x00"        // 1×1, no local palette
   . "\x02\x02\x4c\x01\x00"        // LZW compressed pixel data
   . "\x3b";                        // GIF terminator
