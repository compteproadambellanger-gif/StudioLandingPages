<?php
/**
 * Publish API
 * POST /server/api/publish.php
 * Body JSON: { "project_id": 123 }
 *
 * Fetches page_json from DB, renders semantic HTML, saves to
 * /server/generated/{slug}/index.html, and marks project as published.
 */

require_once __DIR__ . '/../../server/config/cors.php';
require_once __DIR__ . '/../../db.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// ── Input ─────────────────────────────────────────────────────────────────────
$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$projectId = (int)($body['project_id'] ?? 0);

if (!$projectId) {
    http_response_code(422);
    echo json_encode(['error' => 'project_id is required']);
    exit;
}

// ── Fetch project ─────────────────────────────────────────────────────────────
$stmt = $pdo->prepare('SELECT * FROM projects WHERE id = :id');
$stmt->execute([':id' => $projectId]);
$project = $stmt->fetch();

if (!$project) {
    http_response_code(404);
    echo json_encode(['error' => 'Project not found']);
    exit;
}

$blocks = json_decode($project['page_json'], true);
if (!is_array($blocks)) {
    $blocks = [];
}

// ── HTML Helpers ──────────────────────────────────────────────────────────────
function esc(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// ── Block Renderers ───────────────────────────────────────────────────────────
function renderHero(array $b): string
{
    $headline    = esc($b['headline']    ?? 'Welcome');
    $subheadline = isset($b['subheadline']) ? esc($b['subheadline']) : '';
    $ctaText     = esc($b['cta_text']    ?? 'Get Started');
    $ctaUrl      = esc($b['cta_url']     ?? '#');
    $bgColor     = esc($b['bg_color']    ?? '#0f172a');
    $textColor   = esc($b['text_color']  ?? '#ffffff');
    $subHtml     = $subheadline !== '' ? '<p class="hero__sub">' . $subheadline . '</p>' : '';

    return '
    <section class="hero" style="background:' . $bgColor . ';color:' . $textColor . ';">
        <div class="container hero__inner">
            <h1 class="hero__headline">' . $headline . '</h1>
            ' . $subHtml . '
            <a class="btn btn--primary" href="' . $ctaUrl . '">' . $ctaText . '</a>
        </div>
    </section>';
}

function renderFeatures(array $b): string
{
    $title   = esc($b['title']    ?? 'Features');
    $sub     = isset($b['subtitle']) ? esc($b['subtitle']) : '';
    $items   = $b['items'] ?? [];
    $subHtml = $sub !== '' ? '<p class="section-subtitle">' . $sub . '</p>' : '';

    $cards = '';
    foreach ($items as $item) {
        $icon   = esc($item['icon']        ?? "\u{2726}");
        $iTitle = esc($item['title']       ?? '');
        $iDesc  = esc($item['description'] ?? '');
        $cards .= '
            <div class="feature-card">
                <div class="feature-card__icon">' . $icon . '</div>
                <h3 class="feature-card__title">' . $iTitle . '</h3>
                <p class="feature-card__desc">' . $iDesc . '</p>
            </div>';
    }

    return '
    <section class="features">
        <div class="container">
            <h2 class="section-title">' . $title . '</h2>
            ' . $subHtml . '
            <div class="feature-grid">' . $cards . '
            </div>
        </div>
    </section>';
}

function renderTestimonials(array $b): string
{
    $title = esc($b['title'] ?? 'What people say');
    $items = $b['items'] ?? [];

    $cards = '';
    foreach ($items as $item) {
        $quote  = esc($item['quote']  ?? '');
        $author = esc($item['author'] ?? '');
        $role   = isset($item['role'])   ? esc($item['role'])   : '';
        $avatar = isset($item['avatar']) ? esc($item['avatar']) : '';

        if ($avatar !== '') {
            $avatarHtml = '<img class="testimonial__avatar" src="' . $avatar . '" alt="' . $author . '" loading="lazy">';
        } else {
            $initial    = mb_substr($author, 0, 1);
            $avatarHtml = '<div class="testimonial__avatar testimonial__avatar--placeholder">' . $initial . '</div>';
        }
        $roleHtml = $role !== '' ? '<span class="testimonial-card__role">' . $role . '</span>' : '';

        $cards .= '
            <figure class="testimonial-card">
                <blockquote class="testimonial-card__quote">&ldquo;' . $quote . '&rdquo;</blockquote>
                <figcaption class="testimonial-card__author">
                    ' . $avatarHtml . '
                    <div>
                        <strong>' . $author . '</strong>
                        ' . $roleHtml . '
                    </div>
                </figcaption>
            </figure>';
    }

    return '
    <section class="testimonials">
        <div class="container">
            <h2 class="section-title">' . $title . '</h2>
            <div class="testimonial-grid">' . $cards . '
            </div>
        </div>
    </section>';
}

function renderCta(array $b): string
{
    $headline = esc($b['headline'] ?? 'Ready to get started?');
    $bodyTxt  = isset($b['body'])    ? esc($b['body'])    : '';
    $ctaText  = esc($b['cta_text']  ?? 'Sign Up Free');
    $ctaUrl   = esc($b['cta_url']   ?? '#');
    $bgColor  = esc($b['bg_color']  ?? '#6366f1');
    $bodyHtml = $bodyTxt !== '' ? '<p class="cta-section__body">' . $bodyTxt . '</p>' : '';

    return '
    <section class="cta-section" style="background:' . $bgColor . ';">
        <div class="container cta-section__inner">
            <h2 class="cta-section__headline">' . $headline . '</h2>
            ' . $bodyHtml . '
            <a class="btn btn--white" href="' . $ctaUrl . '">' . $ctaText . '</a>
        </div>
    </section>';
}

function renderFooter(array $b): string
{
    $brand      = isset($b['brand']) ? esc($b['brand']) : '';
    $copyright  = esc($b['copyright'] ?? ('&copy; ' . date('Y') . ' All rights reserved.'));
    $links      = $b['links'] ?? [];
    $brandHtml  = $brand !== '' ? '<span class="site-footer__brand">' . $brand . '</span>' : '';

    $linksHtml = '';
    foreach ($links as $link) {
        $lText      = esc($link['text'] ?? '');
        $lUrl       = esc($link['url']  ?? '#');
        $linksHtml .= '<a href="' . $lUrl . '">' . $lText . '</a>';
    }
    $navHtml = $linksHtml !== '' ? '<nav class="site-footer__nav">' . $linksHtml . '</nav>' : '';

    return '
    <footer class="site-footer">
        <div class="container site-footer__inner">
            ' . $brandHtml . '
            ' . $navHtml . '
            <p class="site-footer__copy">' . $copyright . '</p>
        </div>
    </footer>';
}

function renderBlocks(array $blocks): string
{
    $html = '';
    foreach ($blocks as $block) {
        $type = $block['type'] ?? '';
        switch ($type) {
            case 'hero':         $html .= renderHero($block);         break;
            case 'features':     $html .= renderFeatures($block);     break;
            case 'testimonials': $html .= renderTestimonials($block); break;
            case 'cta':          $html .= renderCta($block);          break;
            case 'footer':       $html .= renderFooter($block);       break;
            // Unknown types are silently skipped
        }
    }
    return $html;
}

function buildFullPage(string $title, string $blocksHtml, int $projectId): string
{
    $css = '
        /* ── Reset & Base ─────────────────────────────────────────────── */
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
            font-family: "Inter", system-ui, -apple-system, sans-serif;
            font-size: 16px; line-height: 1.6;
            color: #1e293b; background: #ffffff;
            -webkit-font-smoothing: antialiased;
        }
        img { display: block; max-width: 100%; height: auto; }
        a   { color: inherit; text-decoration: none; }

        /* ── Container ────────────────────────────────────────────────── */
        .container {
            width: 100%; max-width: 1120px;
            margin-inline: auto;
            padding-inline: clamp(1rem, 5vw, 2.5rem);
        }

        /* ── Buttons ──────────────────────────────────────────────────── */
        .btn {
            display: inline-block; padding: 0.75rem 2rem;
            border-radius: 0.5rem; font-weight: 600; font-size: 1rem;
            cursor: pointer;
            transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
            border: 2px solid transparent;
        }
        .btn:hover  { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,.15); }
        .btn:active { transform: translateY(0); }
        .btn--primary { background: #6366f1; color: #fff; border-color: #6366f1; }
        .btn--primary:hover { background: #4f46e5; border-color: #4f46e5; }
        .btn--white { background: #fff; color: #6366f1; border-color: #fff; }
        .btn--white:hover { opacity: .92; }

        /* ── Section headings ─────────────────────────────────────────── */
        .section-title {
            font-size: clamp(1.75rem, 4vw, 2.75rem); font-weight: 800;
            text-align: center; margin-bottom: 0.75rem; letter-spacing: -0.02em;
        }
        .section-subtitle {
            text-align: center; color: #64748b; font-size: 1.125rem;
            margin-bottom: 3rem; max-width: 640px; margin-inline: auto;
        }

        /* ── Hero ─────────────────────────────────────────────────────── */
        .hero { position: relative; overflow: hidden; padding: clamp(5rem, 12vw, 9rem) 0; }
        .hero::before {
            content: ""; position: absolute; inset: 0;
            background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,255,255,.08), transparent);
            pointer-events: none;
        }
        .hero__inner {
            display: flex; flex-direction: column; align-items: center;
            text-align: center; gap: 1.5rem; position: relative; z-index: 1;
        }
        .hero__headline {
            font-size: clamp(2.25rem, 7vw, 4.5rem); font-weight: 900;
            line-height: 1.1; letter-spacing: -0.03em;
            animation: fadeUp 0.7s ease both;
        }
        .hero__sub {
            font-size: clamp(1rem, 2.5vw, 1.35rem); opacity: 0.85;
            max-width: 640px; animation: fadeUp 0.7s 0.15s ease both;
        }
        .hero .btn { animation: fadeUp 0.7s 0.3s ease both; font-size: 1.1rem; padding: 0.875rem 2.5rem; }

        /* ── Features ─────────────────────────────────────────────────── */
        .features { padding: clamp(4rem, 8vw, 7rem) 0; background: #f8fafc; }
        .feature-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            gap: 1.75rem; margin-top: 3rem;
        }
        .feature-card {
            background: #fff; border-radius: 1rem; padding: 2rem;
            border: 1px solid #e2e8f0;
            transition: transform 0.25s ease, box-shadow 0.25s ease;
            animation: fadeUp 0.6s ease both;
        }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,.08); }
        .feature-card__icon { font-size: 2rem; margin-bottom: 1rem; line-height: 1; }
        .feature-card__title { font-size: 1.125rem; font-weight: 700; margin-bottom: 0.5rem; }
        .feature-card__desc  { color: #64748b; font-size: .95rem; line-height: 1.65; }

        /* ── Testimonials ─────────────────────────────────────────────── */
        .testimonials { padding: clamp(4rem, 8vw, 7rem) 0; background: #fff; }
        .testimonial-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 1.75rem; margin-top: 3rem;
        }
        .testimonial-card {
            background: #f8fafc; border-radius: 1rem; padding: 2rem;
            border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 1.25rem;
        }
        .testimonial-card__quote { font-size: 1rem; line-height: 1.75; color: #334155; font-style: italic; }
        .testimonial-card__author { display: flex; align-items: center; gap: .75rem; font-style: normal; }
        .testimonial__avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .testimonial__avatar--placeholder {
            width: 48px; height: 48px; border-radius: 50%;
            background: #6366f1; color: #fff;
            display: flex; align-items: center; justify-content: center;
            font-weight: 700; font-size: 1.25rem; flex-shrink: 0;
        }
        .testimonial-card__role { display: block; font-size: .85rem; color: #64748b; }

        /* ── CTA ──────────────────────────────────────────────────────── */
        .cta-section { padding: clamp(4rem, 8vw, 7rem) 0; color: #fff; }
        .cta-section__inner {
            display: flex; flex-direction: column; align-items: center;
            text-align: center; gap: 1.25rem;
        }
        .cta-section__headline { font-size: clamp(1.75rem, 4vw, 3rem); font-weight: 800; letter-spacing: -0.02em; }
        .cta-section__body { font-size: 1.125rem; opacity: .9; max-width: 560px; }

        /* ── Footer ───────────────────────────────────────────────────── */
        .site-footer { background: #0f172a; color: #94a3b8; padding: 2.5rem 0; }
        .site-footer__inner {
            display: flex; flex-wrap: wrap;
            align-items: center; justify-content: space-between; gap: 1rem;
        }
        .site-footer__brand { font-weight: 700; font-size: 1.1rem; color: #fff; }
        .site-footer__nav   { display: flex; gap: 1.5rem; flex-wrap: wrap; }
        .site-footer__nav a { color: #94a3b8; font-size: .9rem; transition: color .15s ease; }
        .site-footer__nav a:hover { color: #fff; }
        .site-footer__copy  { font-size: .85rem; }

        /* ── Animations ───────────────────────────────────────────────── */
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Responsive ───────────────────────────────────────────────── */
        @media (max-width: 600px) {
            .site-footer__inner { flex-direction: column; text-align: center; }
            .site-footer__nav   { justify-content: center; }
        }
    ';

    $trackingImg = '<img src="/server/api/tracking-pixel.php?pid=' . $projectId . '" '
        . 'width="1" height="1" alt="" style="display:none;position:absolute;" aria-hidden="true">';

    return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>' . $title . '</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    <style>' . $css . '
    </style>
</head>
<body>
' . $blocksHtml . '
' . $trackingImg . '
</body>
</html>';
}

// ── Generate & Save ───────────────────────────────────────────────────────────
$title      = htmlspecialchars($project['name'], ENT_QUOTES, 'UTF-8');
$blocksHtml = renderBlocks($blocks);
$fullHtml   = buildFullPage($title, $blocksHtml, $projectId);

$outputDir  = __DIR__ . '/../generated/' . $project['slug'];
$outputFile = $outputDir . '/index.html';

if (!is_dir($outputDir)) {
    mkdir($outputDir, 0755, true);
}
file_put_contents($outputFile, $fullHtml);

// ── Update DB status ──────────────────────────────────────────────────────────
$pdo->prepare("UPDATE projects SET status = 'published' WHERE id = :id")
    ->execute([':id' => $projectId]);

// ── Respond ───────────────────────────────────────────────────────────────────
$publicUrl = '/server/generated/' . $project['slug'] . '/index.html';

http_response_code(200);
echo json_encode([
    'success'    => true,
    'public_url' => $publicUrl,
    'slug'       => $project['slug'],
    'message'    => 'Project published successfully',
], JSON_UNESCAPED_SLASHES);
