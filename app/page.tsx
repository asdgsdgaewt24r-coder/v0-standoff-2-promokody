'use client'

import { useEffect, useState } from 'react'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import { createClient } from '@/lib/supabase/client'

export default function Home() {
  const [landing, setLanding] = useState<'promo' | 'knife'>('promo')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLanding = async () => {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('site_settings')
          .select('active_landing')
          .eq('id', 1)
          .single()

        if (error) throw error
        setLanding(data?.active_landing || 'promo')
      } catch (err) {
        console.error('[v0] Error fetching landing:', err)
        setLanding('promo')
      } finally {
        setLoading(false)
      }
    }

    fetchLanding()

    // Poll for changes every 5 seconds
    const interval = setInterval(fetchLanding, 5000)

    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-400" />
      </div>
    )
  }

  return landing === 'knife' ? <LandingKnife /> : <LandingPromo />
}
