'use client'

import { useEffect, useState } from 'react'
import type { ActiveLanding } from '@/lib/security-toggles'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingHrc from '@/components/landing-hrc'
import LandingVault from '@/components/landing-vault'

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
    case 'vault':
      return <LandingVault />
    case 'hrc':
    default:
      return <LandingHrc />
  }
}

export default function LandingSwitcher({
  initialLanding,
}: {
  initialLanding: ActiveLanding
}) {
  const [landing, setLanding] = useState<ActiveLanding>(initialLanding)

  useEffect(() => {
    let cancelled = false
    let es: EventSource | null = null
    let fallbackTimer: number | null = null
    let sseAlive = false

    const applyLanding = (next: unknown) => {
      if (cancelled) return
      if (typeof next !== 'string') return
      setLanding((prev) => (prev === (next as ActiveLanding) ? prev : (next as ActiveLanding)))
    }

    const pollOnce = async () => {
      try {
        const res = await fetch('/api/site-settings', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as { active_landing?: string }
        applyLanding(data.active_landing)
      } catch {
        // Network blip — next tick retries.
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
            stopFallbackPolling()
            applyLanding(payload.active_landing)
          } catch {
            // Malformed frame — wait for next.
          }
        })
        es.onerror = () => {
          if (!sseAlive) startFallbackPolling()
        }
      } catch {
        startFallbackPolling()
      }
    } else {
      // EventSource not available — rely entirely on polling.
      startFallbackPolling()
    }

    // NOTE: Do NOT call startFallbackPolling() unconditionally here.
    // When SSE connects successfully it stops polling itself (stopFallbackPolling
    // is called inside the 'landing' handler). Starting polling here as well
    // would make it run permanently in parallel with SSE, causing redundant
    // /api/site-settings requests every 60s even when SSE is healthy.

    return () => {
      cancelled = true
      stopFallbackPolling()
      if (es) es.close()
    }
  }, [])

  return renderLanding(landing)
}
