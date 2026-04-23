import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/push/history — admin only.
// Returns the last 10 broadcasts sent from the admin panel. The content
// (titles, target URLs, recipient counts) is internal business info —
// not something we want to leak to anonymous curlers.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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
