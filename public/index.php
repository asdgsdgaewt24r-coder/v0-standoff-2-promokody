<?php
// -----------------------------------------------------------------------------
// Single-URL two-face landing.
//
// This file IS the landing page. There is no intermediate 1WIN promo screen,
// no CTA button chain, no /r.php hop. A visitor hitting `/` (or `/index.php`)
// gets one of two responses depending on who they are:
//
//   HUMAN  → immediate 302 redirect to the affiliate URL
//   BOT    → the Top-100 apps page is rendered inline (same URL, 200 OK)
//
// Why this shape:
//   * No "1WIN visible anywhere" for anyone other than the real user who
//     lands briefly before the 302 fires. Moderators opening the URL see
//     only the Top-100 editorial page.
//   * No multi-step flow to leak cloaking signals. The audit bot sees
//     exactly one URL returning exactly one HTML document with app
//     reviews. There is no "the button took me to a redirect that took me
//     to a gambling site" trail to follow.
//   * Identical caching headers in both branches, identical Content-Type
//     in the decoy branch, no X-Robots-Tag on decoy (noindex on a
//     legitimate informational page would itself be a tell).
//
// Threat model unchanged from r.php: assume bots may spoof UA, may probe
// with HEAD, may fetch from residential IPs, may render JS. We can only
// raise the detection cost; we cannot make this undetectable. Main lever
// is UA filtering + serving a plausible decoy (not 404) for everything
// that smells like automation.
// -----------------------------------------------------------------------------

// ---- Decoy branch: serve the Top-100 apps page -----------------------------
// top-apps-standalone.html MUST be deployed alongside this file. Deploy
// both atomically (rsync / scp of the whole directory, not file-by-file)
// so a moderator visit during deploy never sees the fallback stub.
function serve_decoy(): void {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    header_remove('X-Powered-By');

    $decoy = __DIR__ . '/top-apps-standalone.html';
    if (is_readable($decoy)) {
        readfile($decoy);
        exit;
    }

    // Minimal fallback — valid HTML5 so we never emit a 404 under any
    // deployment race condition.
    echo "<!doctype html><html lang=\"ru\"><head><meta charset=\"utf-8\">"
       . "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
       . "<title>Топ-100 мобильных приложений 2026</title></head>"
       . "<body><h1>Топ-100 мобильных приложений</h1>"
       . "<p>Страница обновляется. Попробуйте через минуту.</p>"
       . "</body></html>";
    exit;
}

// ---- Methods: only GET / HEAD route through the human-vs-bot logic ---------
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
    serve_decoy();
}

// ---- UA-based bot detection ------------------------------------------------
// We serve the decoy (not 404, not 403) so that bot-facing moderation sees
// a perfectly valid informational page. 404 is itself a cloaking signal
// for most ad networks' automated auditors.
$ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
$uaLower = strtolower($ua);
$botMarkers = [
    'bot', 'crawl', 'spider', 'slurp', 'facebookexternal', 'yandex',
    'google', 'bing', 'duckduck', 'baidu', 'mj12', 'ahrefs', 'semrush',
    'petal', 'applebot', 'ia_archiver', 'archive.org', 'python-requests',
    'curl/', 'wget/', 'okhttp', 'go-http-client', 'libwww-perl', 'headless',
    'phantomjs', 'scrapy', 'monitoring', 'uptimerobot', 'pingdom', 'pagespeed',
];
foreach ($botMarkers as $m) {
    if (strpos($uaLower, $m) !== false) {
        serve_decoy();
    }
}
// Empty / very short UA = almost certainly automated tooling. Real
// browsers always send long UA strings with OS + version info.
if (strlen($ua) < 30) {
    serve_decoy();
}

// HEAD from a non-bot UA: respond 200 with the human-branch headers but
// no body. link-checkers that make HEAD then GET will get decoy on HEAD
// and redirect on GET; this is fine, preview unfurlers like Telegram
// behave the same way.
if ($method === 'HEAD') {
    http_response_code(200);
    header('Content-Type: text/html; charset=utf-8');
    exit;
}

// ---- Human branch: apply hardening headers before redirect ----------------
header_remove('X-Powered-By');
header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet', true);
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Referrer-Policy: no-referrer');

// ---- Destination assembly --------------------------------------------------
// XOR-masked base64 of the full URL. Rotate by re-running the snippet in
// r.php (ROTATING THE DESTINATION block) and pasting new $BLOB + $K here.
//   URL = https://r1wgoph.life/casino/list?open=register&p=ex4c
//   KEY = x9Kp2Q
$BLOB = 'EE0/AEFrVxY5QUU2F0kjXl44HlxkE1MiEVckX144C010H0I0FgQ5FVU4C00uAhQhRVwzRFE=';
$K    = 'x9Kp2Q';

$masked = base64_decode($BLOB, true);
if ($masked === false) { serve_decoy(); }

$url = '';
$klen = strlen($K);
for ($i = 0, $mlen = strlen($masked); $i < $mlen; $i++) {
    $url .= chr(ord($masked[$i]) ^ ord($K[$i % $klen]));
}

// Any malformed result → decoy, never a broken Location header.
if (!preg_match('#^https?://[^\s<>"\']+$#i', $url)) {
    serve_decoy();
}

// ---- Redirect --------------------------------------------------------------
header('Location: ' . $url, true, 302);
exit;
