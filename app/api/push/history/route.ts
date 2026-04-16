import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, body, image_url, action_url, btn1_label, btn2_label, recipient_count, sent_at, status
       FROM push_notifications ORDER BY sent_at DESC LIMIT 10`
    )
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
