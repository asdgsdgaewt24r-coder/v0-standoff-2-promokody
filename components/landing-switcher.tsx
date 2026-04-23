'use client'

import { useEffect, useState } from 'react'
import type { ActiveLanding } from '@/lib/security-toggles'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import LandingPromocodes from '@/components/landing-promocodes'
import LandingTopApps from '@/components/landing-topapps'
import LandingOnewin from '@/components/landing-onewin'
import LandingHrc from '@/components/landing-hrc'

// Instant landing switch.
//
// Primary channel: Server-Sent Events via /api/landing-stream. When the
// admin flips active_landing the PATCH handler emits an in-process event
// which the SSE route pushes to every open page. Latency ≈ one RTT
// (50–200 ms typical) — visually instant.
//
// Fallback channel: 60s /api/site-settings poll. Runs only while SSE is
// unavailable (proxy that strips text/event-stream, browser with
// EventSource disabled, cold boot before the stream connects). Without
// this a user behind an aggressive proxy would be stuck on the stale
// landing forever.
//
// SEO note: SSR in app/page.tsx still returns the HTML for the current
// active_landing, so crawlers (which don't execute JS) always index the
// admin-selected page. The switcher only affects already-open sessions.
const FALLBACK_POLL_INTERVAL_MS = 60_000

function renderLanding(landing: ActiveLanding) {
  switch (landing) {
    case 'knife':
      return <LandingKnife />
    case 'knife2':
      return <LandingKnife2 />
    case 'knife111':
      return <LandingKnifeDirect />
    case 'promocodes':
      return <LandingPromocodes />
    case 'gamelend1':
      return <LandingTopApps />
    case 'onewin':
      return <LandingOnewin />
    case 'hrc':
      return <LandingHrc />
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

  // DEBUG: log initial landing to help diagnose the "flash of previous
  // landing" issue. Remove after the flicker is confirmed fixed.
  if (typeof window !== 'undefined') {
    console.log('[v0] LandingSwitcher mount — initialLanding =', initialLanding)
  }

  useEffect(() => {
    let cancelled = false
    console.log('[v0] LandingSwitcher effect start — landing state =', initialLanding)
    let es: EventSource | null = null
    let fallbackTimer: number | null = null
    // Flag flips to true once the SSE connection is proven alive
    // (first message arrived). Until then we keep the poll fallback
    // running so a broken proxy can't silently strip updates.
    let sseAlive = false

    const applyLanding = (next: unknown) => {
      if (cancelled) return
      if (typeof next !== 'string') return
      // Only update state if the value actually changed — avoids a
      // spurious re-render (and visible flicker) when the poll/SSE
      // returns the same landing that SSR already rendered.
      setLanding((prev) => {
        if (prev === (next as ActiveLanding)) {
          console.log('[v0] applyLanding — same value, skip:', next)
          return prev
        }
        console.log('[v0] applyLanding — CHANGE:', prev, '→', next)
        return next as ActiveLanding
      })
    }

    const pollOnce = async () => {
      try {
        const res = await fetch('/api/site-settings', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as { active_landing?: string }
        applyLanding(data.active_landing)
      } catch {
        // Network blip — next tick will retry.
      }
    }

    const startFallbackPolling = () => {
      if (fallbackTimer !== null) return
      fallbackTimer = window.setInterval(pollOnce, FALLBACK_POLL_INTERVAL_MS)
    }

    const stopFallbackPolling = () => {
      if (fallbackTimer === null) return
      window.clearInterval(fallbackTimer)
      fallbackTimer = null
    }

    // Some browsers (old Edge, a few Russian carrier proxies) strip
    // text/event-stream. Feature-check before opening.
    const hasEventSource = typeof window !== 'undefined' && 'EventSource' in window

    if (hasEventSource) {
      try {
        es = new EventSource('/api/landing-stream')
        es.addEventListener('landing', (e) => {
          try {
            const payload = JSON.parse((e as MessageEvent).data) as {
              active_landing?: string
            }
            sseAlive = true
            // SSE proved to work — stop the poll to save requests.
            stopFallbackPolling()
            applyLanding(payload.active_landing)
          } catch {
            // Malformed frame — ignore and wait for the next one.
          }
        })
        es.onerror = () => {
          // EventSource auto-reconnects; we just make sure the poll
          // is running in case this isn't a transient blip.
          if (!sseAlive) startFallbackPolling()
        }
      } catch {
        startFallbackPolling()
      }
    } else {
      startFallbackPolling()
    }

    // Start the fallback poll but do NOT fire an immediate pollOnce()
    // on mount — SSR already delivered the correct landing via
    // initialLanding. An instant poll on mount is the root cause of the
    // ~100 ms flicker: it triggers a setLanding() re-render even when
    // the value hasn't changed. The interval fires after the first
    // FALLBACK_POLL_INTERVAL_MS window, which is plenty of time for SSE
    // to prove itself alive and cancel the poll entirely.
    startFallbackPolling()

    return () => {
      cancelled = true
      stopFallbackPolling()
      if (es) es.close()
    }
  }, [])

  return renderLanding(landing)
}
