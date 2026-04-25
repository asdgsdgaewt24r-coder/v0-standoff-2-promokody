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

// Yandex IP ranges (AS13238) — used by every Yandex crawler,
// including the Direct moderation bot at 5.255.x.x. Even when the UA
// is spoofed, traffic from these networks is by definition automation
// from Yandex infrastructure and must never see /admin or /sub.
//
// Source: https://yandex.com/ips
// We hardcode CIDR /16 prefixes for cheap startsWith() matching at
// edge runtime — full CIDR math is overkill for this defence.
const YANDEX_IP_PREFIXES = [
  '5.45.',         // 5.45.192.0/18
  '5.255.',        // 5.255.192.0/18 — Direct moderation bot lives here
  '37.9.',         // 37.9.115.0/27 etc
  '37.140.',       // 37.140.128.0/17
  '77.88.',        // 77.88.0.0/18
  '84.201.',       // 84.201.128.0/18
  '87.250.',       // 87.250.224.0/19
  '90.156.',       // 90.156.176.0/22
  '93.158.',       // 93.158.128.0/18
  '95.108.',       // 95.108.128.0/17
  '100.43.',       // 100.43.64.0/19
  '130.193.',      // 130.193.32.0/19
  '141.8.',        // 141.8.128.0/18
  '178.154.',      // 178.154.128.0/17
  '199.21.99.',    // 199.21.99.0/24
  '199.36.240.',   // 199.36.240.0/22
  '213.180.',      // 213.180.192.0/19
]

function looksLikeBot(ua: string): boolean {
  if (!ua || ua.length < 10) return true // empty/tiny UA = automation
  const lower = ua.toLowerCase()
  // Explicit early-exit on yandex tokens for clarity in logs and to
  // make the intent obvious: every Yandex crawler — including
  // YandexDirect's landing-page moderation bot, YandexMetrika's
  // sanity probe, and YandexBot's organic indexer — must get 404 on
  // protected paths. They are still allowed on /, /knife, /knife2,
  // /hrc because those are legitimate landings.
  if (lower.includes('yandex')) return true
  return BOT_UA_PATTERNS.some((p) => lower.includes(p))
}

function isYandexIp(ip: string): boolean {
  return YANDEX_IP_PREFIXES.some((p) => ip.startsWith(p))
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  )
}

/**
 * Best-effort client IP extraction. Cloudflare, Vercel and most
 * reverse proxies populate one of these headers; we fall back to
 * a NextRequest-internal field if nothing works.
 */
function clientIp(req: NextRequest): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-real-ip') ??
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ??
    ''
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
  const ip = clientIp(req)

  // Block on EITHER signal — UA pattern OR Yandex IP range. Two
  // independent checks because each one can be evaded individually:
  //   - UA can be spoofed (trivially) to "Mozilla/5.0 (Windows...)"
  //   - IP can be hidden behind a residential proxy
  // But Yandex's own moderation bot uses a real Yandex IP AND a
  // recognisable UA, so requiring both would let it through.
  if (looksLikeBot(ua) || isYandexIp(ip)) {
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
