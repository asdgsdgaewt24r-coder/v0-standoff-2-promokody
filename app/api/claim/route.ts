import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code') || ''

  if (!code) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  const supabase = await createClient()

  const { data: link } = await supabase
    .from('short_links')
    .select('id, target_url, clicks')
    .eq('code', code)
    .single()

  if (!link) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Increment click counter (fire and forget)
  supabase
    .from('short_links')
    .update({ clicks: link.clicks + 1 })
    .eq('id', link.id)
    .then(() => {})

  // Ensure absolute URL for redirect
  const targetUrl = link.target_url.startsWith('http')
    ? link.target_url
    : `https://${link.target_url}`

  return NextResponse.redirect(targetUrl, { status: 302 })
}
