'use client'

import { useEffect, useRef, useCallback } from 'react'

type LandingType = 'promo' | 'knife' | 'knife2' | 'landl' | 'knife111'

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

// Get or create visitor ID (persists across sessions)
function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  
  let visitorId = localStorage.getItem('visitor_id')
  if (!visitorId) {
    visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem('visitor_id', visitorId)
  }
  return visitorId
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

  const trackEvent = useCallback(async (data: AnalyticsData) => {
    try {
      const utmParams = getUTMParams()
      
      await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: getVisitorId(),
          session_id: getSessionId(),
          event_type: data.event_type,
          landing_type: data.landing_type || landingType,
          referrer: document.referrer || null,
          page_url: window.location.href,
          ...utmParams,
        }),
      })
    } catch {
      // silent — analytics must never break UX
    }
  }, [landingType])

  // Track page visit on mount
  useEffect(() => {
    if (!tracked.current) {
      tracked.current = true
      trackEvent({ event_type: 'visit', landing_type: landingType })
    }
  }, [trackEvent, landingType])

  // Return function to track clicks
  const trackClick = useCallback(() => {
    trackEvent({ event_type: 'click', landing_type: landingType })
  }, [trackEvent, landingType])

  return { trackClick }
}
