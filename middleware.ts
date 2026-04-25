import { NextRequest, NextResponse } from 'next/server'

/**
 * Edge middleware that hides sensitive routes from bots and scrapers.
 *
 * The two protected paths (`/admin/*` and `/sub/*`) should never be
 * indexed, archived, or cataloged by any third party. We can't stop a
 * determined human, but we can make automated reconnaissance return
 * a flat 404 — which keeps these paths out of leaked crawl databases,
 * shodan, censys, archive.org, security scanners, etc.
 *
 * Strategy:
 *   1. Match user agents that self-identify as bots/crawlers/scrapers.
 *   2. Match suspicious requests with no UA at all (most curl/python).
 *   3. Match well-known headless browser signatures.
 *   4. For matched requests on protected paths -> 404 (not 403).
 *      404 is critical: 403 tells the bot "something exists here";
 *      404 tells it "move on, nothing was ever here".
 *
 * We deliberately do NOT block bots from `/`, `/knife`, `/knife2`,
 * `/hrc`, etc — those landings *want* to be indexed by Yandex/Google.
 */

// Comprehensive list of bot/crawler user-agent fragments. Matched
// case-insensitively as substrings. Sourced from
// https://github.com/monperrus/crawler-user-agents +
// known scrapers/SEO tools/security scanners we want to repel.
const BOT_UA_PATTERNS = [
  // Generic crawler tokens.
  'bot', 'crawler', 'spider', 'scraper', 'fetch', 'crawl', 'slurp',
  'archiver', 'monitor', 'preview', 'snippet',
  // SEO / competitive intel tools — these are the noisiest scrapers.
  'ahrefs', 'semrush', 'mj12', 'majestic', 'dotbot', 'rogerbot',
  'screamingfrog', 'serpstatbot', 'sistrix', 'seokicks', 'seolyt',
  'linkdex', 'nimbostratus', 'bublup', 'detectify',
  // Security scanners trying to find admin panels.
  'nessus', 'nikto', 'sqlmap', 'wpscan', 'nuclei', 'whatweb',
  'masscan', 'zgrab', 'zoominfo', 'censys', 'shodan',
  // Archive / cache services.
  'wayback', 'archive.org', 'ia_archiver',
  // Generic HTTP libraries — almost always automation, not real users.
  'python-requests', 'python-urllib', 'aiohttp', 'httpx',
  'go-http-client', 'java/', 'okhttp', 'curl/', 'wget/',
  'libwww-perl', 'lwp-trivial', 'scrapy', 'mechanize',
  // Headless browser tells.
  'headlesschrome', 'phantomjs', 'puppeteer', 'playwright',
  'selenium', 'webdriver',
  // Misc
  'facebookexternalhit', 'twitterbot', 'discordbot', 'telegrambot',
  'whatsapp', 'slackbot', 'linkedinbot', 'embedly',
] as const

// Routes where we want maximum stealth. Any request on these paths
// from a recognised bot returns 404 instead of the real page.
const PROTECTED_PREFIXES = ['/admin', '/sub']

function looksLikeBot(ua: string): boolean {
  if (!ua || ua.length < 10) return true // empty/tiny UA = automation
  const lower = ua.toLowerCase()
  return BOT_UA_PATTERNS.some((p) => lower.includes(p))
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  )
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Only run the bot check on the paths we actually want to hide.
  // Everything else (landings, public APIs, _next assets) flows
  // through untouched — Yandex/Google must still be able to crawl
  // the homepage to rank it.
  if (!isProtectedPath(pathname)) return NextResponse.next()

  const ua = req.headers.get('user-agent') ?? ''

  if (looksLikeBot(ua)) {
    // 404 (not 403) — pretend the route doesn't exist at all. Bots
    // that get 403 will queue the URL for retry; bots that get 404
    // mark it dead and forget. We also strip caching so a future real
    // user (with the same edge node) is not served the 404.
    return new NextResponse('Not Found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        // Belt-and-suspenders: tell well-behaved indexers to forget
        // they ever saw the URL. Bots that ignore this still get 404.
        'x-robots-tag': 'noindex, nofollow, noarchive, nosnippet',
      },
    })
  }

  // Real-looking UA on a protected route — let it through. The page
  // itself can do its own auth (admin login, etc).
  const res = NextResponse.next()
  // Defense in depth: even when serving the real page, set robots
  // headers so any well-behaved indexer that somehow got authenticated
  // (e.g. Googlebot logged in via leaked cookie) refuses to index it.
  res.headers.set('x-robots-tag', 'noindex, nofollow, noarchive, nosnippet')
  return res
}

// Only invoke this middleware on the protected paths to minimise
// edge runtime cost. Other routes never enter this code path.
export const config = {
  matcher: ['/admin/:path*', '/sub/:path*'],
}
