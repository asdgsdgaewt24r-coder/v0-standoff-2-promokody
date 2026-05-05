import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM brawl_reviews ORDER BY created_at DESC`)
    return NextResponse.json(rows, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { username, avatar, text, rating } = await request.json()
    const { rows } = await pool.query(
      `INSERT INTO brawl_reviews (username, avatar, text, rating) VALUES ($1, $2, $3, $4) RETURNING *`,
      [username, avatar || username?.charAt(0)?.toUpperCase() || 'A', text, rating]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
