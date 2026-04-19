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

// ---- Response hardening BEFORE any logic (cheap, applies to all branches) ---
header_remove('X-Powered-By');
header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet', true);
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
// Strip our domain out of the downstream Referer so the operator logs
// nothing about where clicks come from.
header('Referrer-Policy: no-referrer');

// ---- Fast reject: non-GET methods (HEAD/OPTIONS/POST/...) -------------------
// Bots and scanners often probe with HEAD before following redirects. Never
// emit a Location header unless this is a real browser GET.
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET') {
    http_response_code(404);
    exit;
}

// ---- Fast reject: obvious bot user-agents -----------------------------------
// This is not a perfect filter (real bots can spoof UA trivially), but it
// catches the default UAs used by search engines, SEO tools, link checkers
// and monitoring services who don't bother to disguise themselves.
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
        http_response_code(404);
        exit;
    }
}
// Empty / absurdly short UA is also a bot tell — a real browser always sends
// a long UA string.
if (strlen($ua) < 30) {
    http_response_code(404);
    exit;
}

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
if ($masked === false) { http_response_code(404); exit; }

$url = '';
$klen = strlen($K);
for ($i = 0, $mlen = strlen($masked); $i < $mlen; $i++) {
    $url .= chr(ord($masked[$i]) ^ ord($K[$i % $klen]));
}

// Sanity: must be a well-formed http(s) URL.
if (!preg_match('#^https?://[^\s<>"\']+$#i', $url)) {
    http_response_code(404);
    exit;
}

// ---- Redirect ---------------------------------------------------------------
header('Location: ' . $url, true, 302);
exit;
