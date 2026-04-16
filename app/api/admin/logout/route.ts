import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_session')?.value

    if (token) {
      await pool.query(`DELETE FROM admin_sessions WHERE token = $1`, [token])
    }

    const response = NextResponse.json({ success: true })
    response.cookies.delete('admin_session')
    return response
  } catch {
    return NextResponse.json({ error: 'Ошибка выхода' }, { status: 500 })
  }
}
