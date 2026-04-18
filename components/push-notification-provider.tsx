'use client'

import { useEffect } from 'react'

export default function PushNotificationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Defer SW registration until the browser is idle so it can't compete
    // with first paint / hydration for the main thread. Registering a
    // Service Worker kicks off JS parsing + install lifecycle events,
    // which historically showed up as a 100–400ms CPU spike right after
    // page load — exactly the "half-second loading glitch" some users
    // noticed. Running it at idle keeps the behaviour identical (push
    // still works) but hides the cost from time-to-interactive.
    const register = () => {
      if (!('serviceWorker' in navigator)) return
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Silent fail — SW is not critical to the UX.
      })
    }

    // requestIdleCallback isn't in every browser (Safari <16.4), so fall
    // back to a short timeout. Either way, registration no longer blocks
    // the critical rendering path.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    }
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(register, { timeout: 3000 })
    } else {
      const t = window.setTimeout(register, 1500)
      return () => window.clearTimeout(t)
    }
  }, [])

  return <>{children}</>
}
