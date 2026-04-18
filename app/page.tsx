import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import pool from '@/lib/db'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { matchDatacenter } from '@/lib/datacenter-cache'
import {
  isAdBotBlockingEnabled,
  isAdModerationBot,
  logAdBotHit,
} from '@/lib/ad-bot-detector'

export const dynamic = 'force-dynamic'

export default async function Home() {
  // Bot/competitor protection — evaluate first so we can short-circuit before any heavy work.
  // Order:
  //   1) Ad-moderation bots (YandexDirect, AdsBot-Google, ...) -> 404 so competitors can't
  //      pass moderation and launch ads pointing to our domain.
  //   2) Datacenter IP ranges (in-memory cache, ~0.1ms).
  //   3) Manual IP blacklist.
  //   4) Normal routing.
  const h = await headers()
  const ua = h.get('user-agent') || ''

  let ip: string | null = null
  try {
    ip = await getIpFromHeaders()
  } catch {}

  // 1) Ad-moderation bots — return notFound() to fail ad moderation for competitors.
  try {
    if (isAdModerationBot(ua) && (await isAdBotBlockingEnabled())) {
      logAdBotHit(ua, ip, '/')
      notFound()
    }
  } catch (e: any) {
    // notFound() throws NEXT_NOT_FOUND — re-throw so Next handles it.
    if (e?.digest?.startsWith?.('NEXT_NOT_FOUND')) throw e
  }

  // 2) Datacenter / cloud provider protection — toggled in admin panel.
  try {
    const match = await matchDatacenter(ip)
    if (match) return <LandingLandl />
  } catch {
    // ignore — fall through
  }

  // 3) Manual IP blacklist (competitors added by admin).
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
