import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

// Admin-only: returns raw analytics rows for the dashboard.
// Contains device/browser/IP-derived data, never expose publicly.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || 'all'

    let since = ''
    const now = new Date()
    if (range === '24h') since = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
    else if (range === '7d') since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    else if (range === '30d') since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()

    const query = since
      ? `SELECT id, visitor_id, event_type, utm_source, utm_medium, utm_campaign, utm_content, device_type, browser, os, country, city, referrer, page_url, session_id, landing_type, created_at FROM analytics WHERE created_at >= $1 ORDER BY created_at DESC LIMIT 5000`
      : `SELECT id, visitor_id, event_type, utm_source, utm_medium, utm_campaign, utm_content, device_type, browser, os, country, city, referrer, page_url, session_id, landing_type, created_at FROM analytics ORDER BY created_at DESC LIMIT 5000`

    const { rows } = since ? await pool.query(query, [since]) : await pool.query(query)

    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
