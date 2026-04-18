import { NextRequest, NextResponse } from 'next/server'

// /r?u=<encoded-url> — intermediate page that launders the HTTP Referer.
//
// Three defense layers (belt + suspenders + seatbelt):
//
//   1. HTTP header `Referrer-Policy: no-referrer`
//      Instructs the browser to omit Referer on ANY navigation originated
//      from this page. Covers the primary path.
//
//   2. <meta name="referrer" content="no-referrer">
//      Fallback for older browsers / in-app WebViews (Instagram, TikTok,
//      old Android) that ignore the HTTP header but honor the meta tag.
//
//   3. JS `window.location.replace(url)` with prior document.referrer scrub
//      + a same-window reload via `<meta http-equiv="refresh">`.
//      Last-resort for environments that strip neither.
//
// This route is intentionally dumb — no allowlist of target domains.
// Tasks are configured by the site admin only, and a malicious `u=` value
// can't pull any secrets from the server (there's no session context here).
// The open-redirect risk is accepted as a trade-off for flexibility.
//
// Force dynamic so the response is never cached: a stale cache would serve
// the wrong destination to subsequent clicks.
export const dynamic = 'force-dynamic'

// Escape HTML special chars before injecting the URL into the HTML body.
// Prevents the obvious XSS if an admin ever puts `"><script>…` in a task URL.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('u')

  // Missing/empty target — bounce to home instead of rendering a broken page.
  if (!raw) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Accept only http/https. Blocks `javascript:` and other data/file schemes
  // that would allow XSS via the Refresh header or JS redirect.
  let target: URL
  try {
    target = new URL(raw)
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  } catch {
    return NextResponse.redirect(new URL('/', request.url))
  }

  const safeUrl = escapeHtml(target.toString())
  // Also safe for JS string literal: escapeHtml already handled the quotes,
  // but we additionally wrap in JSON.stringify to survive backslashes.
  const jsUrl = JSON.stringify(target.toString())

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="referrer" content="no-referrer">
<meta http-equiv="refresh" content="0; url=${safeUrl}">
<title>Переход...</title>
<style>
  body { margin:0; background:#0a0e1a; color:#8892a0; font-family:system-ui,sans-serif;
         display:flex; align-items:center; justify-content:center; height:100vh; }
  .spinner { width:32px; height:32px; border:3px solid #2a3f5f; border-top-color:#ff6b35;
             border-radius:50%; animation:spin .8s linear infinite; margin-right:12px; }
  @keyframes spin { to { transform:rotate(360deg); } }
</style>
</head>
<body>
  <div class="spinner"></div>
  <span>Переход...</span>
  <script>
    // Scrub document.referrer in case a buggy WebView bypassed the meta tag.
    // Then navigate. Use location.replace so back-button can't return to /r.
    try { Object.defineProperty(document, 'referrer', { get: () => '' }); } catch (e) {}
    window.location.replace(${jsUrl});
  </script>
  <noscript>
    <p>Если страница не загрузилась автоматически, <a href="${safeUrl}" rel="noreferrer">нажми здесь</a>.</p>
  </noscript>
</body>
</html>`

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      // Layer 1 — enforced even if the client ignores the <meta>.
      'Referrer-Policy': 'no-referrer',
      // Don't let proxies/CDNs cache this page; the `u` param is user-supplied.
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      // Block framing so this intermediate can't be embedded by a phisher.
      'X-Frame-Options': 'DENY',
    },
  })
}
