import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/hrc-settings — public endpoint.
// Returns the single row (id = 1) of editable HRC landing copy.
// Safe to expose to anonymous visitors — all fields are public marketing text.
export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM hrc_settings WHERE id = 1 LIMIT 1`)
    return NextResponse.json(rows[0] || {}, {
      headers: {
        // Admin edits rarely; let browsers cache briefly so the landing
        // doesn't hit the DB on every render.
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
      },
    })
  } catch {
    return NextResponse.json({})
  }
}

// PATCH /api/hrc-settings — admin only.
// Accepts any subset of the editable columns and updates them in one UPDATE.
// Unknown fields are silently dropped (no whitelist needed — we pull the
// actual column list from information_schema so a rogue field can't
// sneak into the UPDATE statement).
export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()

    // Load the real column list so a mismatched payload (e.g. client
    // sent a typo'd key) can't blow up the UPDATE. Also excludes id
    // and updated_at from being directly overwritten.
    const { rows: cols } = await pool.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'hrc_settings' AND table_schema = 'public'`
    )
    const editable = new Set(
      cols.map((c) => c.column_name).filter((c) => c !== 'id' && c !== 'updated_at')
    )

    const keys = Object.keys(body).filter((k) => editable.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }

    const setClauses = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = keys.map((k) => body[k])

    await pool.query(
      `UPDATE hrc_settings SET ${setClauses}, updated_at = now() WHERE id = 1`,
      values
    )

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
