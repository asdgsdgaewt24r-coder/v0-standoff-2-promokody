import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/push/count — admin only.
// Returns the current subscriber count. Shown in the admin push-sender
// UI; no reason to expose subscriber volume publicly.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { rows } = await pool.query(`SELECT COUNT(*)::int as count FROM push_subscriptions`)
    return NextResponse.json({ count: rows[0].count })
  } catch {
    return NextResponse.json({ count: 0 })
  }
}
