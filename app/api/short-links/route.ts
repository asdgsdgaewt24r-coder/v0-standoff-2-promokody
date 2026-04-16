import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM short_links ORDER BY created_at DESC`)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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
