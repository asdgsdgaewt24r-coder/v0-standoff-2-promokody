import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { getIpFromRequest } from '@/lib/get-client-ip'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: 'Логин и пароль обязательны' }, { status: 400 })
    }

    // Use the same trusted-header precedence the rest of the app uses —
    // reading raw X-Forwarded-For would let an attacker poison the audit
    // log with an arbitrary IP and mislead forensics.
    const ip = getIpFromRequest(request) || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    // Find user
    const { rows } = await pool.query(
      `SELECT * FROM admin_users WHERE username = $1 LIMIT 1`,
      [username]
    )
    const user = rows[0]

    if (!user) {
      await pool.query(
        `INSERT INTO admin_login_attempts (username, success, ip_address) VALUES ($1, false, $2)`,
        [username, ip]
      )
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 })
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash)

    if (!isValid) {
      await pool.query(
        `INSERT INTO admin_login_attempts (username, success, ip_address) VALUES ($1, false, $2)`,
        [username, ip]
      )
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 })
    }

    // Create session token
    const token = randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    await pool.query(
      `INSERT INTO admin_sessions (user_id, token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [user.id, token, expiresAt.toISOString(), ip, userAgent]
    )

    await pool.query(`UPDATE admin_users SET last_login = NOW() WHERE id = $1`, [user.id])

    await pool.query(
      `INSERT INTO admin_login_attempts (username, success, ip_address) VALUES ($1, true, $2)`,
      [username, ip]
    )

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username },
    })

    response.cookies.set('admin_session', token, {
      httpOnly: true,
      // В продакшне передавать куку только по HTTPS.
      // В dev-окружении (NODE_ENV !== 'production') разрешаем HTTP
      // для удобства локальной разработки.
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
    })

    return response
  } catch {
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 })
  }
}
