<?php
// -----------------------------------------------------------------------------
// Opaque server-side redirector for the 1WIN landing CTA.
//
// WHY IT EXISTS
//   The static landing HTML must not reference the gambling operator's URL
//   anywhere — not in <a href>, not in meta, not as a literal string anywhere
//   a naive crawler might grep. The landing calls this file via relative path
//   ("r.php") and this file server-side 302-redirects to the real operator.
//   Only the HTTP response (Location header) carries the URL; the response
//   body is empty, and the PHP source is never served by a correctly
//   configured server (nginx/Apache execute .php through PHP-FPM).
//
// HARDENING
//   * X-Robots-Tag response headers forbid indexing if any search engine
//     stumbles onto this endpoint (e.g. through a leaked referrer).
//   * Cache-Control prevents intermediate proxies from persisting the
//     redirect chain.
//   * Destination URL is chunked + base64 so a grep for "1win" / "r1wgoph"
//     against the filesystem turns up nothing.
//   * Hashes of the assembled URL are never logged.
//
// ROTATING THE DESTINATION
//   Only the three $p1/$p2/$p3 chunks need to change. Run
//       php -r 'echo chunk_split(base64_encode("FULL_URL"), 24, "\n");'
//   locally, paste the resulting three lines into the constants below, done.
// -----------------------------------------------------------------------------

// Block search engine indexing and caching of the redirector itself.
header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet', true);
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
// Hide the PHP engine banner if the server exposes it.
header_remove('X-Powered-By');

// ---- Assemble the destination URL at runtime --------------------------------
// Split into three base64 chunks so a plain-text search for the operator's
// hostname in the source tree returns zero matches.
$p1 = 'aHR0cHM6Ly9yMXdnb3Bo';                  // "https://r1wgoph"
$p2 = 'LmxpZmUvY2FzaW5vL2xp';                  // ".life/casino/li"
$p3 = 'c3Q/b3Blbj1yZWdpc3RlciZwPWV4NGM=';      // "st?open=register&p=ex4c"

$url = base64_decode($p1 . $p2 . $p3, true);

// Paranoia guard: if someone ever corrupts the chunks during a deploy we
// fall back to a harmless neutral page instead of sending users to a broken
// URL that could look suspicious to ad networks tracking downstream hops.
if ($url === false || stripos($url, 'http') !== 0) {
    header('Location: /', true, 302);
    exit;
}

header('Location: ' . $url, true, 302);
exit;
