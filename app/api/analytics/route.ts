import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getIpFromRequest } from '@/lib/get-client-ip'

export const dynamic = 'force-dynamic'
export const revalidate = 0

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

    const userAgent = request.headers.get('user-agent') || ''
    const country =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      null
    const city =
      request.headers.get('x-vercel-ip-city') ||
      request.headers.get('cf-ipcity') ||
      null
    const ipAddress = getIpFromRequest(request)

    // Fire-and-forget — don't block client response on DB write
    pool.query(
      `INSERT INTO analytics
        (visitor_id, event_type, utm_source, utm_medium, utm_campaign, utm_content,
         device_type, browser, os, country, city, referrer, page_url, session_id, landing_type, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [
        visitor_id || `visitor_${Math.random().toString(36).substr(2, 9)}`,
        event_type,
        utm_source || null,
        utm_medium || null,
        utm_campaign || null,
        utm_content || null,
        getDeviceType(userAgent),
        getBrowser(userAgent),
        getOS(userAgent),
        country,
        city,
        referrer || null,
        page_url || null,
        session_id || null,
        landing_type || null,
        ipAddress,
      ]
    ).catch((e) => console.error('[analytics] write failed:', e))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
