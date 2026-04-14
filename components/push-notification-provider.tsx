'use client'

import { useEffect } from 'react'

export default function PushNotificationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Only register service worker — analytics handled by useAnalytics hook in landings
    registerServiceWorker()
  }, [])

  async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/sw.js', { scope: '/' })
      } catch {
        // Silent fail
      }
    }
  }

  return <>{children}</>
}
