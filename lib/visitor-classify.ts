// Lightweight visitor fingerprint classification. Runs purely on
// server-collected data (plus anything the client posted) so there's no
// dependency on a fragile UA parsing lib — we just care about the
// signals that matter for Yandex.Direct click fraud.

export interface VisitorInput {
  userAgent?: string | null
  ipChain?: string | null
  referrer?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  yclid?: string | null
  gclid?: string | null
  screenWidth?: number | null
  screenHeight?: number | null
  viewportWidth?: number | null
  viewportHeight?: number | null
  timezone?: string | null
  language?: string | null
  deviceType?: string | null
  hardwareConcurrency?: number | null
  touchSupport?: boolean | null
  isDatacenterIp?: boolean | null
}

export interface ClassificationResult {
  labels: string[]
  risk: number
}

// Known bot / crawler / scraper signatures — case-insensitive, any one
// match bumps the risk significantly.
const BOT_UA = /bot\b|crawler|spider|slurp|headless|phantomjs|puppeteer|playwright|httpclient|wget|curl|python-requests|go-http-client|okhttp|java\/|scrapy/i
const SEARCH_BOT_UA = /yandexbot|googlebot|bingbot|duckduckbot|baiduspider|applebot|facebookexternalhit|twitterbot|linkedinbot|semrushbot|ahrefsbot|mj12bot/i
const SOCIAL_PREVIEW_UA = /facebookexternalhit|twitterbot|telegrambot|whatsapp|vkshare|discordbot|slackbot/i

export function classifyVisitor(v: VisitorInput): ClassificationResult {
  const labels = new Set<string>()
  let risk = 0
  const ua = v.userAgent || ''

  // --- Bot / automation detection ---------------------------------
  if (SEARCH_BOT_UA.test(ua)) {
    labels.add('search-bot')
    risk += 90
  } else if (BOT_UA.test(ua)) {
    labels.add('bot')
    risk += 70
  }
  if (SOCIAL_PREVIEW_UA.test(ua)) {
    labels.add('social-preview')
    risk += 30
  }

  // Empty/short UA is almost always a non-human client.
  if (!ua || ua.length < 20) {
    labels.add('ua-missing')
    risk += 40
  }

  // --- Paid-traffic source sanity ---------------------------------
  // Ad campaigns on Yandex.Direct always set yclid. Traffic tagged as
  // yandex/cpc without yclid almost certainly isn't a real paid click
  // — it's either direct-type-in, a bot replaying URLs, or click-fraud
  // using a scraped template.
  if (v.utmSource?.toLowerCase() === 'yandex' && !v.yclid) {
    labels.add('yandex-no-yclid')
    risk += 45
  }
  if (v.utmSource?.toLowerCase() === 'google' && !v.gclid) {
    labels.add('google-no-gclid')
    risk += 35
  }
  // No referrer on a paid-click visit — suspicious. Real browsers
  // forward the referrer from the Yandex SERP unless aggressive privacy
  // extensions are in play (rare in RU traffic).
  if (v.utmMedium?.toLowerCase() === 'cpc' && !v.referrer) {
    labels.add('no-referer-from-ad')
    risk += 15
  }

  // --- Proxy / VPN / datacenter hints -----------------------------
  // More than one hop in X-Forwarded-For is typical of transparent
  // proxy chains used by fraud farms.
  if (v.ipChain && v.ipChain.split(',').length > 2) {
    labels.add('proxy-chain')
    risk += 20
  }
  if (v.isDatacenterIp) {
    labels.add('datacenter-ip')
    risk += 35
  }

  // --- Device consistency -----------------------------------------
  // An "Android" UA reporting a 1920x1080 screen is a desktop emulator.
  if (
    (v.deviceType === 'mobile' || /android|iphone|ipad/i.test(ua)) &&
    typeof v.screenWidth === 'number' &&
    v.screenWidth > 1200
  ) {
    labels.add('fake-mobile')
    risk += 30
  }

  // Desktop UA with touch + mobile screen — also an anomaly.
  if (
    /windows nt|macintosh/i.test(ua) &&
    v.touchSupport &&
    typeof v.screenWidth === 'number' &&
    v.screenWidth < 800
  ) {
    labels.add('fake-desktop')
    risk += 20
  }

  // --- Timezone vs language mismatch ------------------------------
  // Russian-speaking ad audience but timezone is not in +02:00…+12:00
  // range is a weak but useful signal.
  if (v.language?.toLowerCase().startsWith('ru') && v.timezone) {
    const ruTzHint = /Europe\/|Asia\/(Yekaterinburg|Novosibirsk|Vladivostok|Omsk|Krasnoyarsk|Irkutsk|Kamchatka|Magadan|Sakhalin|Anadyr|Chita)/i
    if (!ruTzHint.test(v.timezone) && !/UTC\+[0-9]+$/i.test(v.timezone)) {
      labels.add('tz-lang-mismatch')
      risk += 10
    }
  }

  // --- hardwareConcurrency: fraud farms often report 2 ------------
  if (v.hardwareConcurrency === 1) {
    labels.add('1-core-cpu')
    risk += 15
  }

  return {
    labels: Array.from(labels),
    risk: Math.min(risk, 100),
  }
}

// Post-visit signals (time on page, whether user moved mouse, click
// timing). Called when the frontend updates the log via beacon.
export function classifyBehaviour(opts: {
  firstClickMs?: number | null
  timeOnPageMs?: number | null
  mouseMoves?: number | null
}): ClassificationResult {
  const labels = new Set<string>()
  let risk = 0

  if (typeof opts.firstClickMs === 'number' && opts.firstClickMs < 1500) {
    // Humans need ~2s minimum to orient and click on a first-visit.
    labels.add('fast-click')
    risk += 40
  }
  if (typeof opts.mouseMoves === 'number' && opts.mouseMoves === 0 && (opts.timeOnPageMs ?? 0) > 2500) {
    labels.add('no-mouse')
    risk += 25
  }
  if (typeof opts.timeOnPageMs === 'number' && opts.timeOnPageMs > 0 && opts.timeOnPageMs < 800) {
    labels.add('insta-bounce')
    risk += 25
  }

  return { labels: Array.from(labels), risk: Math.min(risk, 100) }
}

// Extract device_type, browser, os from UA without any external lib —
// we only need coarse categories for filtering in the admin UI.
export function parseUA(ua: string): {
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot' | 'unknown'
  browser: string
  browserVersion: string
  os: string
  osVersion: string
} {
  const u = ua || ''
  let deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot' | 'unknown' = 'desktop'
  if (BOT_UA.test(u) || SEARCH_BOT_UA.test(u)) deviceType = 'bot'
  else if (/ipad|tablet|kindle|playbook/i.test(u)) deviceType = 'tablet'
  else if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(u)) deviceType = 'mobile'
  else if (!u) deviceType = 'unknown'

  let browser = 'Unknown'
  let browserVersion = ''
  const browserPatterns: [RegExp, string][] = [
    [/YaBrowser\/([\d.]+)/, 'Yandex Browser'],
    [/Edg(?:e|A|iOS)?\/([\d.]+)/, 'Edge'],
    [/OPR\/([\d.]+)/, 'Opera'],
    [/Chrome\/([\d.]+)/, 'Chrome'],
    [/Firefox\/([\d.]+)/, 'Firefox'],
    [/Version\/([\d.]+).*Safari/, 'Safari'],
    [/MSIE ([\d.]+)|Trident\/.*rv:([\d.]+)/, 'IE'],
  ]
  for (const [re, name] of browserPatterns) {
    const m = u.match(re)
    if (m) {
      browser = name
      browserVersion = m[1] || m[2] || ''
      break
    }
  }

  let os = 'Unknown'
  let osVersion = ''
  const osPatterns: [RegExp, string][] = [
    [/Windows NT ([\d.]+)/, 'Windows'],
    [/Mac OS X ([\d_.]+)/, 'macOS'],
    [/Android ([\d.]+)/, 'Android'],
    [/iPhone OS ([\d_]+)|CPU OS ([\d_]+)/, 'iOS'],
    [/Linux/, 'Linux'],
    [/CrOS/, 'ChromeOS'],
  ]
  for (const [re, name] of osPatterns) {
    const m = u.match(re)
    if (m) {
      os = name
      osVersion = (m[1] || m[2] || '').replace(/_/g, '.')
      break
    }
  }

  return { deviceType, browser, browserVersion, os, osVersion }
}
