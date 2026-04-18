import pool from '@/lib/db'

// Patterns used by Yandex.Direct / Google Ads moderation & crawlers.
// Matching any of these means the request is from an ad-moderation bot.
const AD_BOT_PATTERNS: RegExp[] = [
  /YandexDirect/i,
  /YandexDirectDyn/i,
  /YandexAccessibilityBot/i,
  /YandexAdNet/i,
  /YandexMetrika/i,
  /YandexScreenshotBot/i,
  /YandexVerticals/i,
  // Google Ads landing-page scanner (also used for moderation)
  /AdsBot-Google/i,
  /AdsBot-Google-Mobile/i,
  /Mediapartners-Google/i,
]

export function isAdModerationBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false
  return AD_BOT_PATTERNS.some((re) => re.test(userAgent))
}

// Cached setting — refreshed every 30s to avoid DB hit on every request.
let cachedEnabled = false
let cachedAt = 0
const CACHE_TTL_MS = 30_000

export async function isAdBotBlockingEnabled(): Promise<boolean> {
  const now = Date.now()
  if (now - cachedAt < CACHE_TTL_MS) return cachedEnabled

  try {
    const { rows } = await pool.query(
      `SELECT block_ad_moderation_bots FROM site_settings WHERE id = 1 LIMIT 1`
    )
    cachedEnabled = !!rows[0]?.block_ad_moderation_bots
    cachedAt = now
  } catch {
    // Keep last value on DB error.
  }
  return cachedEnabled
}

export function invalidateAdBotCache() {
  cachedAt = 0
}

// Fire-and-forget stats logger. Never blocks the response.
export function logAdBotHit(userAgent: string, ip: string | null, path: string) {
  pool
    .query(
      `INSERT INTO ad_bot_hits (user_agent, ip_address, path) VALUES ($1, $2, $3)`,
      [userAgent.slice(0, 500), ip, path.slice(0, 500)]
    )
    .catch(() => {})
}
