'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GoPage() {
  useEffect(() => {
    const trackAndRedirect = async () => {
      try {
        const supabase = createClient()
        const visitorId = `visitor_${Math.random().toString(36).substr(2, 9)}`

        // Track the click
        await supabase.from('analytics').insert({
          visitor_id: visitorId,
          event_type: 'click',
        })

        // Redirect after tracking
        setTimeout(() => {
          window.location.href = 'https://t.me/standoff2codes'
        }, 100)
      } catch (error) {
        console.error('[v0] Tracking error:', error)
        // Redirect anyway if tracking fails
        window.location.href = 'https://t.me/standoff2codes'
      }
    }

    trackAndRedirect()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block mb-4 w-12 h-12 border-4 border-[#ff6b35] border-t-transparent rounded-full animate-spin" />
        <h1 className="text-2xl font-bold mb-2">Redirecting...</h1>
        <p className="text-[#8892a0]">
          You&apos;re being taken to our Telegram channel
        </p>
      </div>
    </div>
  )
}
