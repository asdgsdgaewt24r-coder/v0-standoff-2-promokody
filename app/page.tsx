'use client'

import { useEffect, useState } from 'react'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import { createClient } from '@/lib/supabase/client'

export default function Home() {
  const [landing, setLanding] = useState<'promo' | 'knife'>('promo')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    
    const fetchLanding = async () => {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('active_landing')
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

    // Subscribe to real-time changes
    const subscription = supabase
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'site_settings',
          filter: 'id=eq.1',
        },
        (payload) => {
          if (payload.new.active_landing) {
            setLanding(payload.new.active_landing)
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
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
