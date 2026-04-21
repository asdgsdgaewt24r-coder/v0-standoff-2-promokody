'use client'

import { useEffect, useState } from 'react'
import type { ActiveLanding } from '@/lib/security-toggles'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import LandingPromocodes from '@/components/landing-promocodes'
import LandingTopApps from '@/components/landing-topapps'
import LandingOnewin from '@/components/landing-onewin'

// Live-switch: every 30s the client polls /api/site-settings and, if the
// admin has picked a different active_landing, unmounts the current
// landing component and mounts the new one — WITHOUT a full page reload.
// This matches the server-side cache TTL (30s in lib/security-toggles.ts)
// so in the worst case a visitor sees the old landing for ~60s after the
// admin flips it; in the best case (server cache already expired) ~30s.
//
// SEO note: SSR still returns the correct HTML for the initial landing,
// so YandexBot/Googlebot see the same thing the admin picked. Bots that
// don't execute JS (the majority of crawlers) never hit the poll loop
// and get a single stable snapshot — exactly what the indexing rule
// mentioned in app/page.tsx requires.
const POLL_INTERVAL_MS = 30_000

function renderLanding(landing: ActiveLanding) {
  switch (landing) {
    case 'knife':
      return <LandingKnife />
    case 'knife2':
      return <LandingKnife2 />
    case 'landl':
      return <LandingLandl />
    case 'knife111':
      return <LandingKnifeDirect />
    case 'promocodes':
      return <LandingPromocodes />
    case 'gamelend1':
      return <LandingTopApps />
    case 'onewin':
      return <LandingOnewin />
    case 'promo':
    default:
      return <LandingPromo />
  }
}

export default function LandingSwitcher({
  initialLanding,
}: {
  initialLanding: ActiveLanding
}) {
  const [landing, setLanding] = useState<ActiveLanding>(initialLanding)

  useEffect(() => {
    // Keep the mounted landing in sync if the admin flips it between
    // SSR and the first client render (e.g. tab opened from cache).
    setLanding(initialLanding)
  }, [initialLanding])

  useEffect(() => {
    let cancelled = false

    async function checkActiveLanding() {
      try {
        // `cache: 'no-store'` is critical — otherwise the browser HTTP
        // cache would hand us the same response for the whole session
        // and the poll would be a no-op. Server route is also dynamic.
        const res = await fetch('/api/site-settings', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as { active_landing?: string }
        if (cancelled) return
        const next = data.active_landing as ActiveLanding | undefined
        if (!next) return
        // Functional updater so we always compare against the latest
        // state, not the value captured when the interval was created.
        setLanding((prev) => (prev === next ? prev : next))
      } catch {
        // Network hiccup — retry on next tick. Nothing to surface.
      }
    }

    const id = window.setInterval(checkActiveLanding, POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  return renderLanding(landing)
}
