import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM brawl_completion_screen LIMIT 1`)
    return NextResponse.json(rows[0] || {}, {
      headers: {
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
      },
    })
  } catch {
    return NextResponse.json({})
  }
}

const ALLOWED_FIELDS = new Set([
  'title', 'subtitle', 'button_text', 'button_url', 'button_color',
  'footer_text', 'image_url',
])

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { id, ...fields } = body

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
      `UPDATE brawl_completion_screen SET ${setClauses} WHERE id = $${values.length}`,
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
