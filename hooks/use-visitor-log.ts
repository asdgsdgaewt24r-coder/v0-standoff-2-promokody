'use client'

import { useCallback, useEffect, useRef } from 'react'

// Fire-and-forget client telemetry that complements the lightweight
// `useAnalytics` hook. This one records the full visitor fingerprint
// into `visitor_logs` so the admin can filter/export IPs for the
// Yandex.Direct "запрещённые IP" list.
//
// Flow:
//   1. On mount: POST /api/track with device + UTM + referrer fields.
//      Server fills in IP, UA parse, geo; returns the log row id.
//   2. While the page is open: count mouse moves and max scroll depth.
//   3. On CTA click: PATCH with clicked=true and first_click_ms.
//   4. On pagehide: PATCH via sendBeacon with time_on_page_ms +
//      mouse_moves + scroll_depth so partial sessions still land.

type LandingType = 'knife' | 'knife2' | 'hrc' | 'sub'

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'ssr'
  try {
    let v = localStorage.getItem('vlog_visitor_id')
    if (!v) {
      v = crypto.randomUUID()
      localStorage.setItem('vlog_visitor_id', v)
    }
    return v
  } catch {
    return 'no-storage'
  }
}

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'ssr'
  try {
    let s = sessionStorage.getItem('vlog_session_id')
    if (!s) {
      s = crypto.randomUUID()
      sessionStorage.setItem('vlog_session_id', s)
    }
    return s
  } catch {
    return 'no-storage'
  }
}

function readParams(): {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  yclid?: string
  gclid?: string
} {
  if (typeof window === 'undefined') return {}
  const sp = new URLSearchParams(window.location.search)
  return {
    utm_source: sp.get('utm_source') || undefined,
    utm_medium: sp.get('utm_medium') || undefined,
    utm_campaign: sp.get('utm_campaign') || undefined,
    utm_content: sp.get('utm_content') || undefined,
    utm_term: sp.get('utm_term') || undefined,
    yclid: sp.get('yclid') || undefined,
    gclid: sp.get('gclid') || undefined,
  }
}

export function useVisitorLog(landingType: LandingType) {
  // Stable reference to the log row id returned by the initial POST.
  const idRef = useRef<string | null>(null)
  const sentRef = useRef(false)
  const mountedAt = useRef<number>(Date.now())
  const firstClickAt = useRef<number | null>(null)
  const mouseMovesRef = useRef(0)
  const maxScrollRef = useRef(0)
  const flushedRef = useRef(false)

  // Initial visit — happens once per page load.
  useEffect(() => {
    if (sentRef.current) return
    sentRef.current = true
    mountedAt.current = Date.now()

    const payload = {
      visitor_id: getOrCreateVisitorId(),
      session_id: getOrCreateSessionId(),
      page_url: window.location.href,
      referrer: document.referrer || null,
      landing_type: landingType,
      screen_width: window.screen?.width ?? null,
      screen_height: window.screen?.height ?? null,
      viewport_width: window.innerWidth ?? null,
      viewport_height: window.innerHeight ?? null,
      pixel_ratio: window.devicePixelRatio ?? null,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      language: navigator.language || null,
      touch_support: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      hardware_concurrency: navigator.hardwareConcurrency ?? null,
      ...readParams(),
    }

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.id) idRef.current = data.id
      })
      .catch(() => {
        /* silent — telemetry failure must not affect UX */
      })
  }, [landingType])

  // Behavioural signal counters.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onMove = () => {
      mouseMovesRef.current += 1
    }
    const onScroll = () => {
      const h = document.documentElement
      const scrolled = (window.scrollY + window.innerHeight) / Math.max(h.scrollHeight, 1)
      const pct = Math.round(scrolled * 100)
      if (pct > maxScrollRef.current) maxScrollRef.current = pct
    }
    // Passive listeners — zero effect on scroll perf.
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Flush on unload — sendBeacon survives a tab close where fetch
  // wouldn't. Must be JSON in a Blob because sendBeacon ignores
  // custom headers for most origins, and a text blob with MIME
  // application/json lets our route parse it via req.json().
  useEffect(() => {
    if (typeof window === 'undefined') return
    const flush = () => {
      if (flushedRef.current || !idRef.current) return
      flushedRef.current = true
      const body = JSON.stringify({
        id: idRef.current,
        time_on_page_ms: Date.now() - mountedAt.current,
        mouse_moves: mouseMovesRef.current,
        scroll_depth: maxScrollRef.current,
      })
      try {
        const blob = new Blob([body], { type: 'application/json' })
        // sendBeacon returns false if the payload was rejected — in
        // practice only when the browser is shutting down fast.
        navigator.sendBeacon('/api/track-beacon', blob)
      } catch {
        /* ignore */
      }
    }
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
    }
  }, [])

  // Returned by the hook so the page can tell us when a real CTA was
  // pressed (this is what actually matters for Yandex click fraud:
  // impression → click on the offer button).
  const trackClick = useCallback(() => {
    if (!idRef.current) return
    if (firstClickAt.current === null) {
      firstClickAt.current = Date.now()
    }
    const firstClickMs = firstClickAt.current - mountedAt.current
    fetch('/api/track', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: idRef.current,
        clicked: true,
        first_click_ms: firstClickMs,
      }),
      keepalive: true,
    }).catch(() => {
      /* silent */
    })
  }, [])

  return { trackClick }
}
