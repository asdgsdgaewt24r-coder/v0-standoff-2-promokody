import type { NextRequest } from 'next/server'
import { headers } from 'next/headers'
import { normalizeIp } from './normalize-ip'

/**
 * Extract real client IP from trusted proxy headers.
 *
 * SECURITY: Header precedence matters. The previous implementation read
 * `X-Forwarded-For` first and took the LEFTMOST value — but X-Forwarded-For
 * is a list that grows left-to-right (`<client-supplied>, <proxy1>, ...`),
 * and `$proxy_add_x_forwarded_for` in nginx APPENDS to it. A client that
 * sends `X-Forwarded-For: 1.2.3.4` in their request would be read as
 * IP `1.2.3.4`, trivially bypassing the blacklist and poisoning analytics.
 *
 * Safe precedence:
 *  1. `X-Real-IP` — set by our own nginx as `$remote_addr` (already the
 *     real client IP thanks to Cloudflare's `set_real_ip_from` +
 *     `real_ip_header CF-Connecting-IP`). Can't be forged by the client
 *     because nginx overwrites whatever the client sent.
 *  2. `CF-Connecting-IP` — set by Cloudflare edge, trusted when the
 *     request genuinely came through CF.
 *  3. `X-Forwarded-For` (RIGHTMOST, not leftmost) — the value that was
 *     appended by the last trusted proxy. Safer than leftmost because
 *     it's the value nginx itself added, not the raw client input.
 *
 * All returned IPs go through normalizeIp so `::ffff:1.2.3.4` is folded
 * to its plain IPv4 form (matches what's stored in ip_blacklist).
 */

function fromHeaders(get: (name: string) => string | null): string | null {
  // 1) X-Real-IP — trusted, set by our nginx from $remote_addr.
  const real = get('x-real-ip')
  const nReal = normalizeIp(real)
  if (nReal) return nReal

  // 2) CF-Connecting-IP — trusted when traffic comes through Cloudflare.
  const cf = get('cf-connecting-ip')
  const nCf = normalizeIp(cf)
  if (nCf) return nCf

  // 3) X-Forwarded-For RIGHTMOST — nginx appends $remote_addr to the end.
  // Taking the last entry means we read the value added by the last trusted
  // proxy hop, not whatever the client pre-populated.
  const xff = get('x-forwarded-for')
  if (xff) {
    const parts = xff.split(',').map((p) => p.trim()).filter(Boolean)
    if (parts.length > 0) {
      const last = parts[parts.length - 1]
      const nLast = normalizeIp(last)
      if (nLast) return nLast
    }
  }

  return null
}

export function getIpFromRequest(request: NextRequest): string | null {
  return fromHeaders((n) => request.headers.get(n))
}

/**
 * Same but for Server Components / Route Handlers that don't receive `request`.
 * Uses the async `headers()` from next/headers (Next 16 requires await).
 */
export async function getIpFromHeaders(): Promise<string | null> {
  const h = await headers()
  return fromHeaders((n) => h.get(n))
}
