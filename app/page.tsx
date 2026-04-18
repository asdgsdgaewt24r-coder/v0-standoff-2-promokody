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

// Ad-moderation bots ONLY (they crawl landing pages during ad approval).
// Excludes general SEO/analytics crawlers (YandexMetrika, Googlebot, BingPreview,
// YandexScreenshotBot) — those must still see normal content for search
// indexation and site verification to work.
const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|AdsBot-Google|Mediapartners-Google|adidxbot|MRCLB/i

async function loadActiveLanding(): Promise<
  'promo' | 'knife' | 'knife2' | 'landl' | 'knife111'
> {
  try {
    const { rows } = await pool.query(
      `SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`
    )
    if (rows[0]?.active_landing) return rows[0].active_landing
  } catch {
    // fallback below
  }
  return 'promo'
}

function renderLanding(landing: string) {
  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  return <LandingPromo />
}

export default async function Home() {
  const toggles = await getSecurityToggles()

  // MASTER KILL-SWITCH — when off, skip ALL protections entirely.
  // No UA inspection, no IP lookup, no datacenter check — page behaves
  // identically for every visitor (including ad-network moderators).
  // Flip this off in admin before launching ads on this domain.
  if (!toggles.protection_master_enabled) {
    return renderLanding(await loadActiveLanding())
  }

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

  // 1) Datacenter / cloud provider protection.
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
  return renderLanding(await loadActiveLanding())
}
