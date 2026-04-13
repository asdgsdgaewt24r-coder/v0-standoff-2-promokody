'use client'

import { useEffect } from 'react'
import { registerServiceWorker } from '@/lib/push-notifications'

export default function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Only register service worker — analytics handled by useAnalytics hook in landings
    registerServiceWorker()
  }, [])

  return <>{children}</>
}
