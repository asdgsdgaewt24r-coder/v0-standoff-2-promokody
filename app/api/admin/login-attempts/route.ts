import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Last 50 admin login attempts (both successful and failed).
// Admin-only — exposes usernames and IPs, not for public.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { rows } = await pool.query(
      `SELECT id, username, success, ip_address, attempted_at
       FROM admin_login_attempts
       ORDER BY attempted_at DESC
       LIMIT 50`
    )
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json([])
  }
}
