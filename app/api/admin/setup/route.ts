import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: 'Логин и пароль обязательны' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Пароль должен быть минимум 6 символов' }, { status: 400 })
    }

    const { rows } = await pool.query(
      `SELECT * FROM admin_users WHERE username = $1 LIMIT 1`,
      [username]
    )
    const existingUser = rows[0]

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    if (existingUser) {
      // Разрешаем смену пароля только если текущий пароль — дефолтный bcrypt-хеш
      // для "changeme" (стандартный начальный пароль из инициализации БД).
      // Если пользователь уже сменил пароль на свой — блокируем изменение через setup.
      const isDefaultPassword = await bcrypt.compare('changeme', existingUser.password_hash)
      if (isDefaultPassword) {
        await pool.query(
          `UPDATE admin_users SET password_hash = $1 WHERE id = $2`,
          [passwordHash, existingUser.id]
        )
        return NextResponse.json({ success: true, message: 'Пароль обновлен' })
      } else {
        return NextResponse.json({ error: 'Пользователь уже настроен' }, { status: 400 })
      }
    }

    await pool.query(
      `INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)`,
      [username, passwordHash]
    )

    return NextResponse.json({ success: true, message: 'Администратор создан' })
  } catch {
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 })
  }
}
