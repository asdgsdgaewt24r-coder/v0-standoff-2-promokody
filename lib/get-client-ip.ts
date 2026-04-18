import type { NextRequest } from 'next/server'
import { headers } from 'next/headers'
import { normalizeIp } from './normalize-ip'

/**
 * Extract real client IP from Nginx / Vercel / Cloudflare headers.
 * Falls back to null if nothing usable found. Always normalized.
 */
export function getIpFromRequest(request: NextRequest): string | null {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    const n = normalizeIp(first)
    if (n) return n
  }
  const real = request.headers.get('x-real-ip')
  const n1 = normalizeIp(real)
  if (n1) return n1
  const cf = request.headers.get('cf-connecting-ip')
  const n2 = normalizeIp(cf)
  if (n2) return n2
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
    const n = normalizeIp(first)
    if (n) return n
  }
  const real = h.get('x-real-ip')
  const n1 = normalizeIp(real)
  if (n1) return n1
  const cf = h.get('cf-connecting-ip')
  const n2 = normalizeIp(cf)
  if (n2) return n2
  return null
}
