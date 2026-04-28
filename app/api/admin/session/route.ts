import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

// Запретить любое кеширование — иначе клиент может получить
// устаревший authenticated:false ответ после релога.
export const dynamic = 'force-dynamic'
export const revalidate = 0

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_session')?.value

    if (!token) {
      return NextResponse.json({ authenticated: false }, { headers: NO_CACHE })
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
      const response = NextResponse.json({ authenticated: false }, { headers: NO_CACHE })
      response.cookies.delete('admin_session')
      return response
    }

    const session = rows[0]
    return NextResponse.json(
      {
        authenticated: true,
        user: { id: session.user_id, username: session.username },
      },
      { headers: NO_CACHE }
    )
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 500, headers: NO_CACHE })
  }
}
