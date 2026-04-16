import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_session')?.value

    if (!token) {
      return NextResponse.json({ authenticated: false })
    }

    const { rows } = await pool.query(
      `SELECT s.*, u.id as user_id, u.username
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token = $1 AND s.expires_at > NOW()
       LIMIT 1`,
      [token]
    )

    if (!rows.length) {
      const response = NextResponse.json({ authenticated: false })
      response.cookies.delete('admin_session')
      return response
    }

    const session = rows[0]
    return NextResponse.json({
      authenticated: true,
      user: { id: session.user_id, username: session.username },
    })
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 500 })
  }
}
