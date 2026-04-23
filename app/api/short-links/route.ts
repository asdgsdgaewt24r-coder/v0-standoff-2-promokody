import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/short-links — admin only.
// The list of all shortlinks is internal (it exposes what redirects the
// team has set up and their target URLs). Individual resolution for
// visitors happens via GET /api/short-links/by-code, which stays public.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { rows } = await pool.query(`SELECT * FROM short_links ORDER BY created_at DESC`)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/short-links — admin only.
// CRITICAL: without auth anyone could mint a /<code> redirect to any URL
// they wanted and share it pretending it's from our domain — trivial
// phishing vehicle.
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { code, target_url, label } = await request.json()

    // Check code collision
    const { rows: existing } = await pool.query(`SELECT id FROM short_links WHERE code = $1`, [code])
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Code already exists' }, { status: 409 })
    }

    const { rows } = await pool.query(
      `INSERT INTO short_links (code, target_url, label) VALUES ($1, $2, $3) RETURNING *`,
      [code, target_url, label]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
