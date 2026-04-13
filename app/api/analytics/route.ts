import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function getDeviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' {
  const ua = userAgent.toLowerCase()
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

function getBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase()
  if (ua.includes('yabrowser')) return 'Yandex'
  if (ua.includes('firefox')) return 'Firefox'
  if (ua.includes('edg')) return 'Edge'
  if (ua.includes('chrome')) return 'Chrome'
  if (ua.includes('safari')) return 'Safari'
  if (ua.includes('opera') || ua.includes('opr')) return 'Opera'
  return 'Other'
}

function getOS(userAgent: string): string {
  const ua = userAgent.toLowerCase()
  if (ua.includes('windows')) return 'Windows'
  if (ua.includes('mac os')) return 'macOS'
  if (ua.includes('linux') && !ua.includes('android')) return 'Linux'
  if (ua.includes('android')) return 'Android'
  if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS'
  return 'Other'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      visitor_id, 
      event_type, 
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      referrer,
      page_url,
      session_id,
      landing_type
    } = body

    if (!event_type || !['visit', 'click'].includes(event_type)) {
      return NextResponse.json({ error: 'Invalid event type' }, { status: 400 })
    }

    const supabase = await createClient()
    const userAgent = request.headers.get('user-agent') || ''
    
    // Support Vercel geo headers, Cloudflare (CF-IPCountry), or plain fallback
    const country =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      null
    const city =
      request.headers.get('x-vercel-ip-city') ||
      request.headers.get('cf-ipcity') ||
      null

    const { error } = await supabase.from('analytics').insert({
      visitor_id: visitor_id || `visitor_${Math.random().toString(36).substr(2, 9)}`,
      event_type,
      utm_source: utm_source || null,
      utm_medium: utm_medium || null,
      utm_campaign: utm_campaign || null,
      utm_content: utm_content || null,
      device_type: getDeviceType(userAgent),
      browser: getBrowser(userAgent),
      os: getOS(userAgent),
      country,
      city,
      referrer: referrer || null,
      page_url: page_url || null,
      session_id: session_id || null,
      landing_type: landing_type || null,
    })

    if (error) {
      console.error('[v0] Analytics insert error:', error)
      return NextResponse.json({ error: 'Failed to record analytics' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] Analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
