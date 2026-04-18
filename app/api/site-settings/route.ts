import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`)
    return NextResponse.json(rows[0] || {})
  } catch {
    return NextResponse.json({})
  }
}

const ALLOWED_SETTINGS = new Set(['redirect_url', 'active_landing', 'push_prompt_on_cta'])

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const keys = Object.keys(body).filter((k) => ALLOWED_SETTINGS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }
    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = keys.map((k) => body[k])
    await pool.query(`UPDATE site_settings SET ${fields} WHERE id = 1`, values)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
