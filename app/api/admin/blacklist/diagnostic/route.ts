import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { getIpFromRequest } from '@/lib/get-client-ip'
import { getSecurityToggles } from '@/lib/security-toggles'
import { diagnoseDatacenter } from '@/lib/datacenter-cache'
import { isDesktopUserAgent } from '@/lib/is-mobile-ua'

/**
 * Diagnostic: tells the admin what the server *actually* sees for their
 * current request — the exact IP (already normalized), whether that IP
 * is blacklisted, whether it falls into a datacenter range, and which
 * protections are currently enabled. Makes it easy to verify a ban worked
 * or understand why it didn't.
 */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const ip = getIpFromRequest(request)
  const toggles = await getSecurityToggles()

  let inBlacklist = false
  if (ip) {
    const { rows } = await pool.query(
      `SELECT 1 FROM ip_blacklist WHERE ip_address = $1 LIMIT 1`,
      [ip]
    )
    inBlacklist = rows.length > 0
  }

  // Intentionally bypasses the toggle: admin wants to see "yes, your IP is in
  // Hetzner's range" even when datacenter protection is currently OFF — so they
  // can test the blocking logic from a known bad IP.
  const datacenterMatch = ip ? await diagnoseDatacenter(ip) : null

  // Also show raw header values so admin can see if nginx forwards correctly.
  const rawHeaders = {
    'x-forwarded-for': request.headers.get('x-forwarded-for'),
    'x-real-ip': request.headers.get('x-real-ip'),
    'cf-connecting-ip': request.headers.get('cf-connecting-ip'),
  }

  // Mirrors the UA-based filter in app/page.tsx so the admin can preview
  // exactly what the current browser would trigger.
  const ua = request.headers.get('user-agent') || ''
  const isDesktop = isDesktopUserAgent(ua)

  return NextResponse.json({
    your_ip: ip,
    in_blacklist: inBlacklist,
    datacenter_match: datacenterMatch
      ? { provider: datacenterMatch.provider, cidr: datacenterMatch.cidr }
      : null,
    is_desktop: isDesktop,
    toggles,
    raw_headers: rawHeaders,
    would_show_landl: Boolean(
      toggles.protection_master_enabled &&
        ((toggles.ip_blacklist_enabled && inBlacklist) ||
          (toggles.datacenter_protection_enabled && datacenterMatch) ||
          (toggles.desktop_blocking_enabled && isDesktop))
    ),
  })
}
