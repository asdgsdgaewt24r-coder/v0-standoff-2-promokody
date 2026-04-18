import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { normalizeIp } from '@/lib/normalize-ip'
import { invalidateIpBlacklistCache } from '@/lib/ip-blacklist-cache'

// Accept IPv4, IPv6, or IPv4/CIDR-like strings (basic sanity, not full validation)
const IP_REGEX = /^[0-9a-fA-F:.]{3,45}$/

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { rows } = await pool.query(
    `SELECT id, ip_address, reason, created_at
     FROM ip_blacklist
     ORDER BY created_at DESC
     LIMIT 500`
  )
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { ip_address, reason } = await request.json()
    const raw = String(ip_address || '').trim()

    if (!raw || !IP_REGEX.test(raw)) {
      return NextResponse.json({ error: 'Некорректный IP' }, { status: 400 })
    }

    // Normalize before storing so `::ffff:1.2.3.4` and `1.2.3.4` become
    // the same row — otherwise the lookup on every request silently misses.
    const ip = normalizeIp(raw) || raw

    const { rows } = await pool.query(
      `INSERT INTO ip_blacklist (ip_address, reason)
       VALUES ($1, $2)
       ON CONFLICT (ip_address) DO UPDATE SET reason = EXCLUDED.reason
       RETURNING id, ip_address, reason, created_at`,
      [ip, reason ? String(reason).slice(0, 200) : null]
    )
    // Invalidate the hot-path cache so the new ban is effective on the next
    // request instead of waiting up to 30s for the TTL to expire.
    invalidateIpBlacklistCache()
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
