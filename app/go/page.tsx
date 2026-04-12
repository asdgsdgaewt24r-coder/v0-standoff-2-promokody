'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function GoPage() {
  const [error, setError] = useState(false)

  useEffect(() => {
    const trackAndRedirect = async () => {
      const supabase = createClient()
      const defaultUrl = 'https://t.me/standoff2codes'
      
      try {
        const visitorId = `visitor_${Math.random().toString(36).substr(2, 9)}`

        // Get redirect URL from settings
        const { data: settings } = await supabase
          .from('site_settings')
          .select('redirect_url')
          .eq('id', 1)
          .single()

        const redirectUrl = settings?.redirect_url || defaultUrl

        // Track the click
        await supabase.from('analytics').insert({
          visitor_id: visitorId,
          event_type: 'click',
        })

        // Redirect after tracking
        setTimeout(() => {
          window.location.href = redirectUrl
        }, 100)
      } catch (err) {
        console.error('[v0] Tracking error:', err)
        setError(true)
        // Redirect anyway if tracking fails
        setTimeout(() => {
          window.location.href = defaultUrl
        }, 500)
      }
    }

    trackAndRedirect()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block mb-4 w-12 h-12 border-4 border-[#ff6b35] border-t-transparent rounded-full animate-spin" />
        <h1 className="text-2xl font-bold mb-2">
          {error ? 'Перенаправление...' : 'Перенаправление...'}
        </h1>
        <p className="text-[#8892a0]">
          Вы переходите в наш Telegram канал
        </p>
      </div>
    </div>
  )
}
