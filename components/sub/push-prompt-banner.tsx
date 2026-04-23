'use client'

import { useEffect, useRef, useState } from 'react'
import { Gift } from 'lucide-react'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const out = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) out[i] = rawData.charCodeAt(i)
  return out
}

/**
 * Top banner shown briefly on /sub when the visitor arrived from the
 * "Премиум нож" landing CTA AND the admin toggle is enabled.
 *
 * Flow:
 *  1. Mount -> check URL `?from=knife` and GET /api/site-settings
 *  2. If enabled + push supported + permission === 'default' -> show banner
 *  3. After a short reveal delay, fire the native permission prompt
 *  4. If granted -> subscribe in the background, quietly hide the banner
 *  5. Banner auto-hides after ~2s even if user ignores the native dialog,
 *     so the rest of the /sub UX is not disturbed.
 */
export default function PushPromptBanner() {
  const [visible, setVisible] = useState(false)
  const firedRef = useRef(false)

  useEffect(() => {
    // Only trigger when user arrived from either knife landing CTA.
    // The banner was originally scoped to "knife" only — when the
    // knife2 variant was added, its CTA silently stopped triggering
    // the push prompt because this check didn't accept it.
    const params = new URLSearchParams(window.location.search)
    const from = params.get('from')
    if (from !== 'knife' && from !== 'knife2') return

    // Avoid re-triggering if user refreshes the page or comes back.
    try {
      if (sessionStorage.getItem('pushPromptFired') === '1') return
    } catch {}

    const supported =
      'Notification' in window &&
      'serviceWorker' in navigator &&
      'PushManager' in window

    if (!supported) return
    if (Notification.permission !== 'default') return

    let cancelled = false
    let hideTimer: ReturnType<typeof setTimeout> | null = null

    ;(async () => {
      try {
        const res = await fetch('/api/site-settings', { cache: 'no-store' })
        if (!res.ok) return
        const settings = await res.json()
        if (!settings?.push_prompt_on_cta) return
        if (cancelled) return

        try { sessionStorage.setItem('pushPromptFired', '1') } catch {}

        // Reveal banner first so user sees the message before the OS dialog.
        setVisible(true)

        // Auto-hide ceiling — keeps UI tidy even if user ignores the dialog.
        hideTimer = setTimeout(() => setVisible(false), 2200)

        // Let the banner animate in, then fire the native prompt.
        setTimeout(() => {
          if (cancelled || firedRef.current) return
          firedRef.current = true
          requestPermissionAndSubscribe().finally(() => {
            // Close banner a bit earlier once the user has answered.
            setVisible(false)
          })
        }, 700)
      } catch {
        // Silent fail — never block /sub
      }
    })()

    return () => {
      cancelled = true
      if (hideTimer) clearTimeout(hideTimer)
    }
  }, [])

  // Manual click as a fallback (e.g. browsers that require a fresh gesture).
  const handleBannerClick = () => {
    if (firedRef.current) return
    firedRef.current = true
    requestPermissionAndSubscribe().finally(() => setVisible(false))
  }

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={handleBannerClick}
      className="fixed left-1/2 -translate-x-1/2 z-[9999] px-4 w-full max-w-md pointer-events-auto cursor-pointer"
      style={{
        top: 'calc(env(safe-area-inset-top) + 12px)',
        animation: 'pp-slide-in 320ms cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-white shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #ff6b35 0%, #e94560 100%)',
          boxShadow: '0 18px 40px rgba(255,107,53,0.45), 0 0 0 1px rgba(255,255,255,0.12)',
        }}
      >
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          <Gift className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold leading-snug flex-1">
          Разреши уведомления и получишь промокод на нож
          <span className="ml-1" aria-hidden>🎁</span>
        </p>
      </div>

      <style>{`
        @keyframes pp-slide-in {
          from { transform: translate(-50%, -120%); opacity: 0; }
          to   { transform: translate(-50%, 0);     opacity: 1; }
        }
      `}</style>
    </div>
  )
}

async function requestPermissionAndSubscribe() {
  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') return

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!vapidKey) return

    const registration =
      (await navigator.serviceWorker.getRegistration('/sw.js')) ||
      (await navigator.serviceWorker.register('/sw.js'))
    await navigator.serviceWorker.ready

    const existing = await registration.pushManager.getSubscription()
    const sub =
      existing ||
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      }))

    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sub),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Silent
  }
}
