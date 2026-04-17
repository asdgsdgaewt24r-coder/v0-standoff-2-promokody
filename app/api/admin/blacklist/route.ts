import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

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
    const ip = String(ip_address || '').trim()

    if (!ip || !IP_REGEX.test(ip)) {
      return NextResponse.json({ error: 'Некорректный IP' }, { status: 400 })
    }

    const { rows } = await pool.query(
      `INSERT INTO ip_blacklist (ip_address, reason)
       VALUES ($1, $2)
       ON CONFLICT (ip_address) DO UPDATE SET reason = EXCLUDED.reason
       RETURNING id, ip_address, reason, created_at`,
      [ip, reason ? String(reason).slice(0, 200) : null]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
