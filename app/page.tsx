import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import pool from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function Home() {
  let landing: 'promo' | 'knife' | 'knife2' | 'landl' = 'promo'

  try {
    const { rows } = await pool.query(`SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`)
    if (rows[0]?.active_landing) landing = rows[0].active_landing
  } catch {
    // fallback to 'promo'
  }

  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  return <LandingPromo />
}
