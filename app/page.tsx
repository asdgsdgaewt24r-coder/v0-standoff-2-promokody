import { headers } from 'next/headers'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import pool from '@/lib/db'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { matchDatacenter } from '@/lib/datacenter-cache'

export const dynamic = 'force-dynamic'

// Ad-moderation bots (Yandex.Direct, Google Ads, Bing Ads, Mail.ru, etc.).
// When they crawl our domain to validate a competitor's ad — we show them
// `landl`, which has no contact info / offers. Moderation fails, competitor
// can't launch an ad pointing to our site.
const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|YandexMetrika|YandexScreenshotBot|AdsBot-Google|Mediapartners-Google|Googlebot-Image|adidxbot|BingPreview|Mail\.RU_Bot|MRCLB/i

export default async function Home() {
  // 0) Ad-moderation bots — straight to landl, no DB, no analytics.
  const h = await headers()
  const ua = h.get('user-agent') || ''
  if (AD_BOT_REGEX.test(ua)) return <LandingLandl />

  // Bot/competitor protection — evaluate first so we can short-circuit before any heavy work.
  // Order: 1) datacenter IP ranges (in-memory cache, ~0.1ms)  2) manual blacklist  3) normal routing.
  let ip: string | null = null
  try {
    ip = await getIpFromHeaders()
  } catch {}

  // 1) Datacenter / cloud provider protection — toggled in admin panel.
  try {
    const match = await matchDatacenter(ip)
    if (match) return <LandingLandl />
  } catch {
    // ignore — fall through
  }

  // 2) Manual IP blacklist (competitors added by admin).
  try {
    if (ip) {
      const { rows } = await pool.query(
        `SELECT 1 FROM ip_blacklist WHERE ip_address = $1 LIMIT 1`,
        [ip]
      )
      if (rows.length > 0) return <LandingLandl />
    }
  } catch {
    // ignore — fall through
  }

  // 3) Normal routing.
  let landing: 'promo' | 'knife' | 'knife2' | 'landl' | 'knife111' = 'promo'
  try {
    const { rows } = await pool.query(
      `SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`
    )
    if (rows[0]?.active_landing) landing = rows[0].active_landing
  } catch {
    // fallback to 'promo'
  }

  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  return <LandingPromo />
}
