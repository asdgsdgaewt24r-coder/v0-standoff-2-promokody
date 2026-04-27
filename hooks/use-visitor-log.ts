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

type LandingType = 'knife' | 'knife2' | 'hrc' | 'sub' | 'vault'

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
  // Yandex Direct dynamic macros — injected by Yandex itself into the
  // landing URL when the user clicks an ad. These survive mobile
  // in-app browsers and Referrer-Policy: no-referrer because they are
  // in the URL query string, not in the referrer header.
  ad_placement?: string      // {source} — "auto.ru" / "pikabu.ru" / "none"
  ad_source_type?: string    // {source_type} — "search" | "context"
  ad_position_type?: string  // {position_type} — "premium" | "dynamic_places" | "other" | "none"
  ad_device_type?: string    // {device_type} — "desktop" | "mobile" | "tablet"
  ad_region_name?: string    // {region_name}
  ad_campaign_name?: string  // {campaign_name_lat}
  ad_ad_id?: string          // {ad_id}
  ad_keyword?: string        // {keyword}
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

/**
 * Treats values like `{source}`, `{position_type}`, `{yclid}` etc as
 * absent. Yandex.Direct's moderation crawler — and any human/bot that
 * opens the raw tracking-URL template directly — visits the landing
 * with macros NOT substituted. We must not store these literals in
 * the DB or they pollute every aggregate ("top placement: {source}").
 */
function cleanMacro(v: string | null): string | undefined {
  if (!v) return undefined
  const trimmed = v.trim()
  if (!trimmed) return undefined
  // Any value starting with `{` and ending with `}` is an unfilled
  // Yandex/Google ad macro placeholder — treat as missing.
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return undefined
  return trimmed
}

function readCurrentParams() {
  if (typeof window === 'undefined') return {}
  const sp = new URLSearchParams(window.location.search)

  const utm_source = cleanMacro(sp.get('utm_source'))
  const utm_medium = cleanMacro(sp.get('utm_medium'))
  const utm_campaign = cleanMacro(sp.get('utm_campaign'))
  const utm_content = cleanMacro(sp.get('utm_content'))
  const utm_term = cleanMacro(sp.get('utm_term'))
  const yclid = cleanMacro(sp.get('yclid'))
  const gclid = cleanMacro(sp.get('gclid'))

  // Yandex.Direct dynamic macro values. Names match the tracking URL
  // template documented in scripts/203_yandex_ad_macros.sql:
  // `placement={source}&source_type={source_type}&position_type={...}&
  //  device={device_type}&region={region_name}`.
  const placement = cleanMacro(sp.get('placement'))
  const source_type = cleanMacro(sp.get('source_type'))
  const position_type = cleanMacro(sp.get('position_type'))
  const device = cleanMacro(sp.get('device'))
  const region = cleanMacro(sp.get('region'))

  // A visit is a Yandex.Direct ad click *only* if Direct itself put
  // evidence of it in the URL — either a yclid or one of the dynamic
  // macros. Without this guard, any email/social/organic campaign that
  // happens to use utm_* would pollute the ad_* columns and the admin
  // would see fake "Яндекс.Директ" blocks in the visitor details.
  const isDirectAd =
    !!yclid ||
    !!placement ||
    !!source_type ||
    !!position_type ||
    utm_source === 'yandex'

  return {
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    utm_term,
    yclid,
    gclid,
    ad_placement: isDirectAd ? placement : undefined,
    ad_source_type: isDirectAd ? source_type : undefined,
    ad_position_type: isDirectAd ? position_type : undefined,
    ad_device_type: isDirectAd ? device : undefined,
    ad_region_name: isDirectAd ? region : undefined,
    // The three UTM-aliased Direct macros. Direct maps them onto UTM
    // params in the same template, so we just reuse those values —
    // but only when we're confident this is actually a Direct click.
    ad_campaign_name: isDirectAd ? utm_campaign : undefined,
    ad_ad_id: isDirectAd ? utm_content : undefined,
    ad_keyword: isDirectAd ? utm_term : undefined,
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

      // Yandex Direct dynamic macros from the landing URL. These are
      // 100% reliable (Yandex injects them server-side) unlike referrer
      // which gets stripped by Referrer-Policy/mobile apps/etc. When
      // present, `ad_placement` is the single most valuable field for
      // click-fraud defense because it names the exact RSA site that
      // served the impression.
      ad_placement: firstTouch.ad_placement,
      ad_source_type: firstTouch.ad_source_type,
      ad_position_type: firstTouch.ad_position_type,
      ad_device_type: firstTouch.ad_device_type,
      ad_region_name: firstTouch.ad_region_name,
      ad_campaign_name: firstTouch.ad_campaign_name,
      ad_ad_id: firstTouch.ad_ad_id,
      ad_keyword: firstTouch.ad_keyword,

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
