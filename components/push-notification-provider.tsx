'use client'

import { useEffect } from 'react'
import { registerServiceWorker } from '@/lib/push-notifications'

export default function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Register service worker for push notifications
    registerServiceWorker()

    // Track page visit
    if (typeof window !== 'undefined') {
      const visitorId = `visitor_${Math.random().toString(36).substr(2, 9)}`
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          event_type: 'visit',
        }),
      }).catch(() => {
        // Silent fail for analytics
      })
    }
  }, [])

  return <>{children}</>
}
