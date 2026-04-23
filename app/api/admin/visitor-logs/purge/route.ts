import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Dedicated "danger zone" endpoint for wiping visitor logs in bulk.
// Kept separate from /action (which operates on selected rows) so the
// UI can require an explicit confirmation flow and so we can audit
// calls to this route independently if needed later.
//
// POST body:
//   { scope: 'all' }                      — TRUNCATE the whole table.
//   { scope: 'older_than', days: number } — delete rows older than N days.
//   { scope: 'clicked' | 'not_clicked' }  — delete by click status.
//   { scope: 'blocked' }                  — delete rows already flagged blocked.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const scope = String(body.scope || '')

  try {
    if (scope === 'all') {
      // TRUNCATE is much faster than DELETE on a large table and also
      // instantly reclaims disk. RESTART IDENTITY is a no-op here
      // because the PK is a uuid, but keeps the intent explicit.
      await pool.query('TRUNCATE TABLE visitor_logs RESTART IDENTITY')
      return NextResponse.json({ ok: true, scope, deleted: 'all' })
    }

    if (scope === 'older_than') {
      const days = Number(body.days)
      if (!Number.isFinite(days) || days <= 0) {
        return NextResponse.json({ error: 'days must be a positive number' }, { status: 400 })
      }
      // Parametrised interval: we must concatenate the number into the
      // interval literal because PG cannot bind a parameter inside an
      // interval constructor. `days` is validated as a finite number
      // above so injection is impossible.
      const res = await pool.query(
        `DELETE FROM visitor_logs WHERE created_at < NOW() - INTERVAL '${Math.floor(days)} days'`
      )
      return NextResponse.json({ ok: true, scope, deleted: res.rowCount ?? 0 })
    }

    if (scope === 'clicked') {
      const res = await pool.query(`DELETE FROM visitor_logs WHERE clicked = TRUE`)
      return NextResponse.json({ ok: true, scope, deleted: res.rowCount ?? 0 })
    }

    if (scope === 'not_clicked') {
      const res = await pool.query(`DELETE FROM visitor_logs WHERE clicked = FALSE`)
      return NextResponse.json({ ok: true, scope, deleted: res.rowCount ?? 0 })
    }

    if (scope === 'blocked') {
      const res = await pool.query(`DELETE FROM visitor_logs WHERE is_blocked = TRUE`)
      return NextResponse.json({ ok: true, scope, deleted: res.rowCount ?? 0 })
    }

    return NextResponse.json({ error: 'unknown scope' }, { status: 400 })
  } catch (e) {
    console.error('[v0] purge failed:', e)
    return NextResponse.json({ error: 'purge failed' }, { status: 500 })
  }
}
