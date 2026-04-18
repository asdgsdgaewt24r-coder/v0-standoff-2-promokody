import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { parseCidr } from '@/lib/cidr-match'
import { invalidateDatacenterCache } from '@/lib/datacenter-cache'

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [settingsRes, rangesRes, statsRes] = await Promise.all([
    pool.query(
      `SELECT datacenter_protection_enabled FROM site_settings WHERE id = 1 LIMIT 1`
    ),
    pool.query(
      `SELECT id, cidr, provider, enabled, hit_count, created_at
         FROM datacenter_ranges
         ORDER BY provider ASC, cidr ASC`
    ),
    pool.query(
      `SELECT provider,
              COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE enabled)::int AS enabled_count,
              COALESCE(SUM(hit_count), 0)::bigint AS total_hits
         FROM datacenter_ranges
         GROUP BY provider
         ORDER BY provider ASC`
    ),
  ])

  return NextResponse.json({
    enabled: !!settingsRes.rows[0]?.datacenter_protection_enabled,
    ranges: rangesRes.rows,
    stats: statsRes.rows.map((r) => ({
      provider: r.provider,
      total: r.total,
      enabled: r.enabled_count,
      hits: Number(r.total_hits),
    })),
  })
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const cidr: string | undefined = body?.cidr?.trim()
  const provider: string | undefined = body?.provider?.trim() || 'Custom'

  if (!cidr) return NextResponse.json({ error: 'CIDR required' }, { status: 400 })
  if (!parseCidr(cidr))
    return NextResponse.json({ error: 'Invalid CIDR (example: 1.2.3.0/24)' }, { status: 400 })

  try {
    const { rows } = await pool.query(
      `INSERT INTO datacenter_ranges (cidr, provider, enabled)
         VALUES ($1, $2, TRUE)
         ON CONFLICT (cidr) DO UPDATE SET provider = EXCLUDED.provider, enabled = TRUE
         RETURNING id, cidr, provider, enabled, hit_count, created_at`,
      [cidr, provider]
    )
    invalidateDatacenterCache()
    return NextResponse.json(rows[0])
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Insert failed'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

// Bulk toggle entire provider at once (e.g. turn off "AWS" in one click)
export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => ({}))

  if (typeof body?.datacenter_protection_enabled === 'boolean') {
    await pool.query(
      `UPDATE site_settings SET datacenter_protection_enabled = $1 WHERE id = 1`,
      [body.datacenter_protection_enabled]
    )
    invalidateDatacenterCache()
    return NextResponse.json({ ok: true })
  }

  if (body?.provider && typeof body?.enabled === 'boolean') {
    await pool.query(
      `UPDATE datacenter_ranges SET enabled = $1 WHERE provider = $2`,
      [body.enabled, body.provider]
    )
    invalidateDatacenterCache()
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Bad request' }, { status: 400 })
}
