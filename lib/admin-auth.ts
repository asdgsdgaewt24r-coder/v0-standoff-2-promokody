import type { NextRequest } from 'next/server'
import pool from '@/lib/db'

/**
 * Verify admin session from cookie. Returns user id/username if valid, else null.
 * Use in admin-only route handlers:
 *
 *   const admin = await requireAdmin(request)
 *   if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
 */
export async function requireAdmin(
  request: NextRequest
): Promise<{ user_id: string; username: string } | null> {
  const token = request.cookies.get('admin_session')?.value
  if (!token) return null

  try {
    const { rows } = await pool.query(
      `SELECT s.user_id, u.username
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token = $1 AND s.expires_at > NOW()
       LIMIT 1`,
      [token]
    )
    if (!rows.length) return null
    return { user_id: rows[0].user_id, username: rows[0].username }
  } catch {
    return null
  }
}
