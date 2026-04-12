import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('admin_session')?.value

    if (token) {
      const supabase = await createClient()
      
      // Delete session from DB
      await supabase
        .from('admin_sessions')
        .delete()
        .eq('token', token)
    }

    // Clear cookie
    const response = NextResponse.json({ success: true })
    response.cookies.delete('admin_session')

    return response
  } catch (error) {
    console.error('[v0] Logout error:', error)
    return NextResponse.json(
      { error: 'Ошибка выхода' },
      { status: 500 }
    )
  }
}
