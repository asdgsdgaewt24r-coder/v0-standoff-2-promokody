import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

/**
 * Returns recent unique IPs from analytics, with visit count and last_seen.
 * Excludes IPs already in the blacklist so the admin sees only actionable rows.
 */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { rows } = await pool.query(
    `SELECT
        a.ip_address,
        COUNT(*)::int AS visits,
        MAX(a.created_at) AS last_seen,
        (ARRAY_AGG(a.country ORDER BY a.created_at DESC))[1] AS country,
        (ARRAY_AGG(a.city ORDER BY a.created_at DESC))[1] AS city,
        (ARRAY_AGG(a.browser ORDER BY a.created_at DESC))[1] AS browser,
        (ARRAY_AGG(a.landing_type ORDER BY a.created_at DESC))[1] AS landing_type
     FROM analytics a
     WHERE a.ip_address IS NOT NULL
       AND a.created_at > NOW() - INTERVAL '7 days'
       AND NOT EXISTS (SELECT 1 FROM ip_blacklist b WHERE b.ip_address = a.ip_address)
     GROUP BY a.ip_address
     ORDER BY last_seen DESC
     LIMIT 100`
  )
  return NextResponse.json(rows)
}
