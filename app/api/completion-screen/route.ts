import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/completion-screen — PUBLIC. /sub renders this screen for everyone.
export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM sub_completion_screen LIMIT 1`)
    return NextResponse.json(rows[0] || {}, {
      // Rarely changes; match the sub-tasks endpoint so the CDN/browser
      // reuses the response across consecutive visits.
      headers: {
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
      },
    })
  } catch {
    return NextResponse.json({})
  }
}

// Whitelist of editable columns so an unknown key in the PATCH body
// can't touch id or anything we don't want overwritten.
const ALLOWED_FIELDS = new Set([
  'title', 'subtitle', 'button_text', 'button_url', 'button_color',
  'footer_text', 'image_url',
])

// PATCH /api/completion-screen — admin only.
// The completion screen's button_url is the final redirect after a visitor
// finishes all tasks. Letting anyone rewrite it = rerouting all traffic
// to a phishing page. Must require auth.
export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { id, ...fields } = body

    // Guard: id must be present — without it the WHERE clause matches
    // nothing and the save silently succeeds without persisting anything.
    if (!id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }

    const keys = Object.keys(fields).filter((k) => ALLOWED_FIELDS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }
    const setClauses = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = [...keys.map((k) => fields[k]), id]
    const result = await pool.query(
      `UPDATE sub_completion_screen SET ${setClauses} WHERE id = $${values.length}`,
      values
    )
    if ((result.rowCount ?? 0) === 0) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
