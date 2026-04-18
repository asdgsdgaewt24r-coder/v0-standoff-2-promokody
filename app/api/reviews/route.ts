import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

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

export async function POST(request: NextRequest) {
  try {
    const { username, text, rating } = await request.json()
    const { rows } = await pool.query(
      `INSERT INTO reviews (username, text, rating) VALUES ($1, $2, $3) RETURNING *`,
      [username, text, rating]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
