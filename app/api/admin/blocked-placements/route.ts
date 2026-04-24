import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET  /api/admin/blocked-placements             → list all
// POST /api/admin/blocked-placements             → add { placement, reason?, stats? }
// DEL  /api/admin/blocked-placements?placement=X → remove
//
// The table behind this is append/remove-only — we don't track edits.
// Duplicate inserts are idempotent via the UNIQUE constraint on placement.

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { rows } = await pool.query(
    `SELECT placement, reason, source, created_at, stats_json
     FROM blocked_placements
     ORDER BY created_at DESC`
  )
  return NextResponse.json({ items: rows })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as {
    placement?: string
    reason?: string
    stats?: unknown
  }

  const placement = String(body.placement || '').trim().toLowerCase()
  if (!placement || placement === 'none') {
    return NextResponse.json({ error: 'invalid_placement' }, { status: 400 })
  }

  await pool.query(
    `INSERT INTO blocked_placements (placement, reason, stats_json, source)
     VALUES ($1, $2, $3, 'manual')
     ON CONFLICT (placement) DO UPDATE
       SET reason = EXCLUDED.reason,
           stats_json = EXCLUDED.stats_json`,
    [placement, body.reason ?? null, body.stats ? JSON.stringify(body.stats) : null]
  )

  return NextResponse.json({ ok: true, placement })
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const u = new URL(req.url)
  const placement = (u.searchParams.get('placement') || '').trim().toLowerCase()
  if (!placement) {
    return NextResponse.json({ error: 'missing_placement' }, { status: 400 })
  }

  await pool.query(`DELETE FROM blocked_placements WHERE placement = $1`, [placement])
  return NextResponse.json({ ok: true })
}
