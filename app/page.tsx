import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 30 // re-fetch from Supabase at most every 30s

export default async function Home() {
  let landing: 'promo' | 'knife' | 'knife2' | 'landl' = 'promo'

  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_settings')
      .select('active_landing')
      .eq('id', 1)
      .maybeSingle()
    if (data?.active_landing) landing = data.active_landing
  } catch {
    // fallback to 'promo'
  }

  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  return <LandingPromo />
}
