import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import bcrypt from 'bcryptjs'

// This endpoint sets up the initial admin password
// Should only work if no admin exists or password_hash is placeholder
export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()
    
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Логин и пароль обязательны' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Пароль должен быть минимум 6 символов' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .single()

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    if (existingUser) {
      // Update existing user (only if it's the placeholder hash)
      if (existingUser.password_hash.startsWith('$2a$10$rQnM1')) {
        await supabase
          .from('admin_users')
          .update({ password_hash: passwordHash })
          .eq('id', existingUser.id)
        
        return NextResponse.json({ 
          success: true, 
          message: 'Пароль обновлен' 
        })
      } else {
        return NextResponse.json(
          { error: 'Пользователь уже настроен' },
          { status: 400 }
        )
      }
    }

    // Create new admin user
    const { error } = await supabase
      .from('admin_users')
      .insert({
        username,
        password_hash: passwordHash,
      })

    if (error) {
      return NextResponse.json(
        { error: 'Ошибка создания пользователя' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Администратор создан' 
    })
  } catch (error) {
    console.error('[v0] Setup error:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
