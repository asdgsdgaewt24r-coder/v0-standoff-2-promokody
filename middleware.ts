import { NextRequest, NextResponse } from 'next/server'

// Protect all /admin/* routes at the edge — redirect to /admin/login
// if the session cookie is missing. The cookie is validated deeply by
// requireAdmin() inside each route handler, but this early check saves
// a round-trip to the DB for unauthenticated visitors who stumble onto
// an admin URL.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only guard /admin pages (not API routes — those use requireAdmin())
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('admin_session')?.value
    if (!token) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('from', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
