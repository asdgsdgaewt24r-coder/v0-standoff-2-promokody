import { headers } from 'next/headers'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import pool from '@/lib/db'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { matchDatacenter } from '@/lib/datacenter-cache'
import { getSecurityToggles } from '@/lib/security-toggles'

export const dynamic = 'force-dynamic'

// Ad-moderation bots (Yandex.Direct, Google Ads, Bing Ads, Mail.ru, etc.).
const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|YandexMetrika|YandexScreenshotBot|AdsBot-Google|Mediapartners-Google|Googlebot-Image|adidxbot|BingPreview|Mail\.RU_Bot|MRCLB/i

export default async function Home() {
  const toggles = await getSecurityToggles()

  // 0) Ad-moderation bots — straight to landl, no DB, no analytics.
  if (toggles.ad_bot_blocking_enabled) {
    const h = await headers()
    const ua = h.get('user-agent') || ''
    if (AD_BOT_REGEX.test(ua)) return <LandingLandl />
  }

  let ip: string | null = null
  try {
    ip = await getIpFromHeaders()
  } catch {}

  // 1) Datacenter / cloud provider protection (master toggle is inside matchDatacenter()).
  if (toggles.datacenter_protection_enabled) {
    try {
      const match = await matchDatacenter(ip)
      if (match) return <LandingLandl />
    } catch {
      // ignore
    }
  }

  // 2) Manual IP blacklist.
  if (toggles.ip_blacklist_enabled) {
    try {
      if (ip) {
        const { rows } = await pool.query(
          `SELECT 1 FROM ip_blacklist WHERE ip_address = $1 LIMIT 1`,
          [ip]
        )
        if (rows.length > 0) return <LandingLandl />
      }
    } catch {
      // ignore
    }
  }

  // 3) Normal routing.
  let landing: 'promo' | 'knife' | 'knife2' | 'landl' | 'knife111' = 'promo'
  try {
    const { rows } = await pool.query(
      `SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`
    )
    if (rows[0]?.active_landing) landing = rows[0].active_landing
  } catch {
    // fallback
  }

  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  return <LandingPromo />
}
