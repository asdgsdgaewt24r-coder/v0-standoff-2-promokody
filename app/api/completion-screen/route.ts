import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...fields } = body
    const keys = Object.keys(fields)
    const setClauses = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = [...Object.values(fields), id]
    await pool.query(`UPDATE sub_completion_screen SET ${setClauses} WHERE id = $${values.length}`, values)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
