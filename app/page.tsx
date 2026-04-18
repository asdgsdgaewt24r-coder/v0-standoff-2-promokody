import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import pool from '@/lib/db'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ force?: string }>
}) {
  // Fast-path for bots routed here by Nginx (X-Force-Decoy header OR ?force=landl).
  // We bypass DB entirely to keep server load minimal under bot attacks.
  const sp = await searchParams
  const h = await headers()
  if (sp?.force === 'landl' || h.get('x-force-decoy') === '1') {
    return <LandingLandl />
  }

  let landing: 'promo' | 'knife' | 'knife2' | 'landl' | 'knife111' = 'promo'

  try {
    const { rows } = await pool.query(
      `SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`
    )
    if (rows[0]?.active_landing) landing = rows[0].active_landing
  } catch {
    // fallback to 'promo'
  }

  // Competitor protection: if visitor IP is blacklisted — force landl.
  // landl is intentionally chosen as the "decoy" landing for blocked visitors.
  try {
    const ip = await getIpFromHeaders()
    if (ip) {
      const { rows } = await pool.query(
        `SELECT 1 FROM ip_blacklist WHERE ip_address = $1 LIMIT 1`,
        [ip]
      )
      if (rows.length > 0) {
        return <LandingLandl />
      }
    }
  } catch {
    // If the check fails for any reason, fall through to normal routing.
  }

  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  return <LandingPromo />
}
