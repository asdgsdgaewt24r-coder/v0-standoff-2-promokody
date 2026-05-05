'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useVisitorLog } from '@/hooks/use-visitor-log'

// All page identifiers tracked by analytics. The three landings MUST
// stay in sync with the ActiveLanding union in lib/security-toggles.ts,
// the CHECK constraint on site_settings.active_landing, and the label
// map in analytics-dashboard.tsx. 'sub' is the task-flow page —
// technically not a landing but we still want its visit/click funnel
// in the dashboard.
type LandingType = 'knife' | 'knife2' | 'hrc' | 'sub' | 'vault' | 'brawl' | 'brawl-pass'

interface AnalyticsData {
  event_type: 'visit' | 'click'
  landing_type?: LandingType
}

// Get or create session ID
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = sessionStorage.getItem('analytics_session_id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    sessionStorage.setItem('analytics_session_id', sessionId)
  }
  return sessionId
}

// Get or create visitor ID (persists across sessions).
// Key MUST match the one used in use-visitor-log.ts ('vlog_visitor_id')
// so that analytics rows and visitor_log rows share the same visitor
// identity and can be correlated in the admin dashboard.
function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  try {
    let visitorId = localStorage.getItem('vlog_visitor_id')
    if (!visitorId) {
      visitorId = crypto.randomUUID()
      localStorage.setItem('vlog_visitor_id', visitorId)
    }
    return visitorId
  } catch {
    return 'no-storage'
  }
}

// Parse UTM parameters from URL
function getUTMParams(): Record<string, string | null> {
  if (typeof window === 'undefined') return {}
  
  const params = new URLSearchParams(window.location.search)
  return {
    utm_source: params.get('utm_source'),
    utm_medium: params.get('utm_medium'),
    utm_campaign: params.get('utm_campaign'),
    utm_content: params.get('utm_content'),
  }
}

export function useAnalytics(landingType: LandingType) {
  const tracked = useRef(false)
  const lastClickAt = useRef(0)
  // Detailed per-visit logger runs in parallel to the lightweight
  // aggregated analytics. The hook below posts a visit row on mount
  // and returns its own trackClick() which we fan-out to from the
  // outer trackClick so every landing gets rich logs for free without
  // touching its component code.
  const vlog = useVisitorLog(landingType)

  const trackEvent = useCallback((data: AnalyticsData) => {
    try {
      const utmParams = getUTMParams()
      const payload = JSON.stringify({
        visitor_id: getVisitorId(),
        session_id: getSessionId(),
        event_type: data.event_type,
        landing_type: data.landing_type || landingType,
        referrer: document.referrer || null,
        page_url: window.location.href,
        ...utmParams,
      })

      // Prefer navigator.sendBeacon for `click` events: the user is
      // about to leave the page via the CTA href, and regular fetch()
      // requests often get cancelled mid-flight by the navigation.
      // sendBeacon is queued by the browser and guaranteed to deliver
      // even after unload. For `visit` events it doesn't matter,
      // but we use the same path for simplicity.
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' })
        const sent = navigator.sendBeacon('/api/analytics', blob)
        if (sent) return
      }

      // Fallback: fire-and-forget fetch with keepalive so it survives
      // navigation on browsers that don't support sendBeacon.
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // silent — analytics must never break UX
      })
    } catch {
      // silent — analytics must never break UX
    }
  }, [landingType])

  // Track page visit on mount, but only once per session per landing
  // type. Previously, when landing-switcher.tsx remounted a different
  // landing component after the admin flipped active_landing mid-session,
  // useAnalytics re-fired a `visit` event for the new landing — a single
  // human got counted twice in funnel numbers. We key on the landing
  // type so legitimately navigating between /sub and a landing still
  // records one visit per page type.
  useEffect(() => {
    if (tracked.current) return
    tracked.current = true

    if (typeof window !== 'undefined') {
      const key = `analytics_visited_${landingType}`
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    }

    trackEvent({ event_type: 'visit', landing_type: landingType })
  }, [trackEvent, landingType])

  // Return function to track clicks, throttled to 1 click per 800ms.
  // Double-tap on mobile and fat-finger presses otherwise inflate CTR
  // without any real user intent change.
  const trackClick = useCallback(() => {
    const now = Date.now()
    if (now - lastClickAt.current < 800) return
    lastClickAt.current = now
    trackEvent({ event_type: 'click', landing_type: landingType })
    // Also mark the corresponding visitor_log row as clicked so we can
    // later filter & export non-clicking IPs as suspected fraud.
    vlog.trackClick()
  }, [trackEvent, landingType, vlog])

  return { trackClick }
}
