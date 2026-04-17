import type { NextRequest } from 'next/server'
import { headers } from 'next/headers'

/**
 * Extract real client IP from Nginx / Vercel / Cloudflare headers.
 * Falls back to null if nothing usable found.
 */
export function getIpFromRequest(request: NextRequest): string | null {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    // Format: "client, proxy1, proxy2" — first entry is the real client
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  const real = request.headers.get('x-real-ip')
  if (real) return real.trim()
  const cf = request.headers.get('cf-connecting-ip')
  if (cf) return cf.trim()
  return null
}

/**
 * Same but for Server Components / Route Handlers that don't receive `request`.
 * Uses the async `headers()` from next/headers (Next 16 requires await).
 */
export async function getIpFromHeaders(): Promise<string | null> {
  const h = await headers()
  const xff = h.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  const real = h.get('x-real-ip')
  if (real) return real.trim()
  const cf = h.get('cf-connecting-ip')
  if (cf) return cf.trim()
  return null
}
