import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_session')?.value

    if (!token) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      )
    }

    const supabase = await createClient()

    // Find valid session
    const { data: session, error } = await supabase
      .from('admin_sessions')
      .select('*, admin_users(*)')
      .eq('token', token)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (error || !session) {
      const response = NextResponse.json(
        { authenticated: false },
        { status: 401 }
      )
      response.cookies.delete('admin_session')
      return response
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.admin_users.id,
        username: session.admin_users.username,
      },
    })
  } catch (error) {
    console.error('[v0] Session check error:', error)
    return NextResponse.json(
      { authenticated: false, error: 'Ошибка проверки сессии' },
      { status: 500 }
    )
  }
}
