'use client'

import { useCallback, useEffect, useRef } from 'react'

// Fire-and-forget client telemetry that complements the lightweight
// `useAnalytics` hook. Records the full visitor fingerprint into
// `visitor_logs` so the admin can filter/export IPs for the
// Yandex.Direct "запрещённые IP" list.
//
// Flow:
//   1. On mount: POST /api/track with the CURRENT URL/referrer/UTM
//      for this page-view, plus the ORIGINAL (first-touch) values
//      we persisted in sessionStorage on the very first page-view
//      of this session. That way a visit logged on /sub still knows
//      "this user arrived from yandex.ru/clck/... with yclid=abc".
//   2. While the page is open: count mouse moves + max scroll depth.
//   3. On CTA click: PATCH with clicked=true + first_click_ms.
//   4. On pagehide: PATCH via sendBeacon with time_on_page_ms so
//      partial sessions still land.

type LandingType = 'knife' | 'knife2' | 'hrc' | 'sub'

const FIRST_TOUCH_KEY = 'vlog_first_touch'

type FirstTouch = {
  referrer: string | null
  page_url: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  yclid?: string
  gclid?: string
}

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

function readCurrentParams() {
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

/**
 * Returns the first-touch snapshot for the current tab. If this is
 * the very first page-view of the session, captures the current
 * referrer + URL + ad params and stores them for the rest of the tab's
 * lifetime. Subsequent calls (after internal navigation) return the
 * stored snapshot so the "real" entry point is preserved.
 *
 * Key insight: by the time the user navigates internally, the
 * referrer becomes our own origin and UTM tags are gone from the URL,
 * so without this mechanism every non-landing page-view looks like a
 * self-referral and traffic attribution is destroyed.
 */
function getFirstTouch(): FirstTouch {
  if (typeof window === 'undefined') {
    return { referrer: null, page_url: '' }
  }
  try {
    const existing = sessionStorage.getItem(FIRST_TOUCH_KEY)
    if (existing) {
      const parsed = JSON.parse(existing) as FirstTouch
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {
    /* fall through */
  }

  const params = readCurrentParams()
  const snapshot: FirstTouch = {
    referrer: document.referrer || null,
    page_url: window.location.href,
    ...params,
  }
  try {
    sessionStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(snapshot))
  } catch {
    /* storage might be disabled — fall back to this tab only */
  }
  return snapshot
}

export function useVisitorLog(landingType: LandingType) {
  const idRef = useRef<string | null>(null)
  const sentRef = useRef(false)
  const mountedAt = useRef<number>(Date.now())
  const firstClickAt = useRef<number | null>(null)
  const mouseMovesRef = useRef(0)
  const maxScrollRef = useRef(0)
  const flushedRef = useRef(false)

  useEffect(() => {
    if (sentRef.current) return
    sentRef.current = true
    mountedAt.current = Date.now()

    const firstTouch = getFirstTouch()
    const current = readCurrentParams()

    const payload = {
      visitor_id: getOrCreateVisitorId(),
      session_id: getOrCreateSessionId(),

      // Current page view — what THIS row represents.
      page_url: window.location.href,
      referrer: document.referrer || null,
      landing_type: landingType,
      ...current,

      // First-touch attribution — where the user ORIGINALLY arrived
      // from in this session. Server uses this to compute
      // traffic_source + referrer_host and exposes both fields in the
      // admin logger so you can see "came from Яндекс.Директ" even
      // when the row itself was generated on /sub.
      original_referrer: firstTouch.referrer,
      original_page_url: firstTouch.page_url,
      original_utm_source: firstTouch.utm_source,
      original_utm_medium: firstTouch.utm_medium,
      original_utm_campaign: firstTouch.utm_campaign,
      original_utm_content: firstTouch.utm_content,
      original_utm_term: firstTouch.utm_term,
      original_yclid: firstTouch.yclid,
      original_gclid: firstTouch.gclid,

      // Device / browser fingerprint.
      screen_width: window.screen?.width ?? null,
      screen_height: window.screen?.height ?? null,
      viewport_width: window.innerWidth ?? null,
      viewport_height: window.innerHeight ?? null,
      pixel_ratio: window.devicePixelRatio ?? null,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      language: navigator.language || null,
      touch_support: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      hardware_concurrency: navigator.hardwareConcurrency ?? null,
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
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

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
