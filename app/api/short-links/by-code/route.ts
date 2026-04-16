import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const code = new URL(request.url).searchParams.get('code')
    if (!code) return NextResponse.json({ error: 'Missing code' }, { status: 400 })

    const { rows } = await pool.query(`SELECT * FROM short_links WHERE code = $1`, [code])
    if (!rows.length) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Increment click counter
    pool.query(`UPDATE short_links SET clicks = clicks + 1 WHERE id = $1`, [rows[0].id])

    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
