'use client'

import { useEffect } from 'react'
import { registerServiceWorker } from '@/lib/push-notifications'

export default function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    registerServiceWorker()

    // Stable visitor ID per browser
    let visitorId = localStorage.getItem('visitor_id')
    if (!visitorId) {
      visitorId = `visitor_${Math.random().toString(36).substr(2, 9)}`
      localStorage.setItem('visitor_id', visitorId)
    }

    // Track only once per tab session, not on every re-render or navigation
    if (sessionStorage.getItem('visit_tracked')) return
    sessionStorage.setItem('visit_tracked', '1')

    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitor_id: visitorId, event_type: 'visit' }),
    }).catch(() => {})
  }, [])

  return <>{children}</>
}
