import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Match /claim=XXXXXX pattern — = sign requires regex match, not Next.js path param
  const claimMatch = pathname.match(/^\/claim=([A-Za-z0-9]{4,10})$/)
  if (claimMatch) {
    const code = claimMatch[1]
    const url = request.nextUrl.clone()
    url.pathname = '/api/claim'
    url.search = `?code=${code}`
    return NextResponse.rewrite(url)
  }

  return NextResponse.next()
}

export const config = {
  // Match any path starting with /claim — Next.js matcher can't handle = directly
  matcher: ['/(claim.*)'],
}
