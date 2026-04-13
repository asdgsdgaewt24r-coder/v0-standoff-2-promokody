'use client'

import { useEffect, useState } from 'react'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import { createClient } from '@/lib/supabase/client'

export default function Home() {
  // Start rendering immediately with default — no loading spinner
  const [landing, setLanding] = useState<'promo' | 'knife'>('promo')

  useEffect(() => {
    const supabase = createClient()
    const fetchLanding = async () => {
      try {
        const { data } = await supabase
          .from('site_settings')
          .select('active_landing')
          .eq('id', 1)
          .single()
        if (data?.active_landing) setLanding(data.active_landing)
      } catch {
        // keep default 'promo'
      }
    }

    fetchLanding()
    // Poll every 30s instead of 5s — reduces DB load 6x
    const interval = setInterval(fetchLanding, 30_000)
    return () => clearInterval(interval)
  }, [])

  return landing === 'knife' ? <LandingKnife /> : <LandingPromo />
}
