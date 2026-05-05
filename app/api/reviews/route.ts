import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/reviews — PUBLIC. /sub page renders testimonials from this.
export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM reviews ORDER BY created_at DESC`)
    return NextResponse.json(rows, {
      // Reviews change rarely; same SWR policy as sub-tasks so the CDN
      // can reuse this response across visitors.
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/reviews — admin only.
// Reviews are a static, curated pool edited by the admin. We never want
// open submissions — without auth anyone could spam the landing with
// arbitrary text ("Scammers, don't trust this site!" etc.).
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { username, avatar, text, rating } = await request.json()
    const { rows } = await pool.query(
      `INSERT INTO reviews (username, avatar, text, rating) VALUES ($1, $2, $3, $4) RETURNING *`,
      [username, avatar || username?.charAt(0)?.toUpperCase() || 'A', text, rating]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
