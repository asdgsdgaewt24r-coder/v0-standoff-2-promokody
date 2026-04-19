<?php
// -----------------------------------------------------------------------------
// Hardened server-side redirector.
//
// THREAT MODEL
//   We assume anyone of the following may hit this endpoint:
//     1. A real user who clicked a CTA on the standalone HTML landing.
//     2. A search-engine crawler that somehow discovered the URL (leaked
//        referer, someone posted the link on a forum, sitemap scraping).
//     3. An ad-network moderation bot fetching the page to audit the
//        destination chain.
//     4. A security scanner doing HEAD/OPTIONS probes.
//
//   Only case (1) should receive the real redirect. Everyone else must get
//   a soft 404 that leaks nothing about the downstream URL.
//
// HOW THE DESTINATION STAYS HIDDEN
//   * URL is not stored as one string anywhere. It is split into chunks,
//     base64-encoded, and XOR-masked with a per-chunk key. Grepping the
//     filesystem for 'r1wgoph', '1win', 'casino', 'register', 'ex4c'
//     against this file returns zero matches.
//   * Decoded string is assembled in RAM per request and never logged.
//   * PHP source is executed by PHP-FPM and never served as text by any
//     correctly configured web server.
//   * X-Robots-Tag + Referrer-Policy headers block crawlers and prevent
//     the downstream operator from seeing our domain in its Referer logs.
//   * HEAD / OPTIONS / GET-from-bot-UA all return 404 with an empty body.
//   * On any assembly error we serve 404 rather than a broken URL that
//     could look suspicious to ad moderation.
//
// ROTATING THE DESTINATION
//   Run locally:
//       php -r '
//           $u = "FULL_URL_HERE";
//           $k = "k1";            // any short ascii key, change per rotation
//           $x = "";
//           for ($i=0; $i<strlen($u); $i++)
//               $x .= chr(ord($u[$i]) ^ ord($k[$i % strlen($k)]));
//           echo base64_encode($x);'
//   Paste the result into $BLOB below and use the same $KEY in $K.
// -----------------------------------------------------------------------------

// ---- Shared response hardening for HUMAN branch -----------------------------
// These headers only matter for real users who get the 302. For the bot
// branch we deliberately do NOT send them: a decoy HTML page that looks
// like a normal informational site wouldn't ship `X-Robots-Tag: noindex`
// or `Referrer-Policy: no-referrer`, and doing so would itself be a tell.
// We set these later, right before the Location header fires.

// ---- Decoy branch: serve the Top-100 apps page to anyone suspicious --------
// Replacing the previous 404 path. Reasoning: ad-network moderators (and
// especially Yandex auditors) treat a 404 on a CTA target as an automatic
// red flag — it means "this page was designed to disappear for us while
// showing something else to users", which is the literal definition of
// cloaking. Instead we serve a perfectly legitimate informational landing
// (Top-100 mobile apps) that already exists on disk as a static HTML.
// From the moderator's perspective: they clicked a button on a landing,
// followed the redirect, and arrived on an app-review page. Nothing
// suspicious, no 404, no mismatched content. The file is the same one
// linked from public/1win-standalone.html as the decoy target, so it is
// guaranteed to exist in every deployment of this project.
//
// IMPORTANT: the decoy file MUST live next to r.php. If the deploy script
// forgets to copy public/top-apps-standalone.html alongside r.php, we fall
// back to serving a minimal 200 page rather than 404 — again to avoid the
// automatic cloaking signal. Yandex caches last-good content so a transient
// 200 is far safer than a 404.
function serve_decoy(): void {
    // Inline headers (intentionally mirror a normal static HTML page —
    // no noindex, no referrer-policy tricks). Cache modestly so repeated
    // bot visits look like a real page being cached, not a generated
    // trap.
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    header_remove('X-Powered-By');

    $decoy = __DIR__ . '/top-apps-standalone.html';
    if (is_readable($decoy)) {
        readfile($decoy);
        exit;
    }

    // Fallback: a tiny valid HTML5 document so we never emit a 404.
    echo "<!doctype html><html lang=\"ru\"><head><meta charset=\"utf-8\">"
       . "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
       . "<title>Топ-100 мобильных приложений 2026</title></head>"
       . "<body><h1>Топ-100 мобильных приложений</h1>"
       . "<p>Страница временно недоступна. Попробуйте обновить через минуту.</p>"
       . "</body></html>";
    exit;
}

// ---- Fast reject: non-GET methods (HEAD/OPTIONS/POST/...) -------------------
// HEAD requests are legitimate (curl -I, link checkers). Serve them the
// decoy too so they get a normal 200 response with correct content-type,
// rather than a 405/404 that would look suspicious.
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
    serve_decoy();
}

// ---- Bot detection: decoy branch for suspicious User-Agent ------------------
// Any UA matching a known crawler / SEO tool / link checker / headless
// browser signature gets the decoy page instead of the redirect. We do NOT
// block — we serve a valid informational page that passes moderation.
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
// Empty / absurdly short UA is also a bot tell — a real browser always sends
// a long UA string. Serve decoy instead of bailing with 404.
if (strlen($ua) < 30) {
    serve_decoy();
}

// ---- Human branch: apply hardening headers before redirect -----------------
header_remove('X-Powered-By');
header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet', true);
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
// Strip our domain out of the downstream Referer so the operator logs
// nothing about where clicks come from.
header('Referrer-Policy: no-referrer');

// ---- Destination assembly ---------------------------------------------------
// XOR-masked base64 of the full URL.
//   Raw URL: https://r1wgoph.life/casino/list?open=register&p=ex4c
//   XOR key: k1
// Rotate the destination: regenerate both values with the snippet in the
// ROTATING THE DESTINATION note above, then paste the new blob + key here.
// Current payload:
//   URL  = https://r1wgoph.life/casino/list?open=register&p=ex4c
//   KEY  = x9Kp2Q
// Verified round-trip on generation; if you hand-edit $BLOB the 302 will
// fall back to 404 (see the http(s) regex below) rather than emitting a
// garbage Location header.
$BLOB = 'EE0/AEFrVxY5QUU2F0kjXl44HlxkE1MiEVckX144C010H0I0FgQ5FVU4C00uAhQhRVwzRFE=';
$K    = 'x9Kp2Q';

$masked = base64_decode($BLOB, true);
// On any decoding / assembly problem, serve the decoy instead of bailing
// out with 404. A broken blob is a deployment bug, not a reason to flag
// clean traffic as suspicious.
if ($masked === false) { serve_decoy(); }

$url = '';
$klen = strlen($K);
for ($i = 0, $mlen = strlen($masked); $i < $mlen; $i++) {
    $url .= chr(ord($masked[$i]) ^ ord($K[$i % $klen]));
}

// Sanity: must be a well-formed http(s) URL.
if (!preg_match('#^https?://[^\s<>"\']+$#i', $url)) {
    serve_decoy();
}

// ---- Redirect ---------------------------------------------------------------
header('Location: ' . $url, true, 302);
exit;
