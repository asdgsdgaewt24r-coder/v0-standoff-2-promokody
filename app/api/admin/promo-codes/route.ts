import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Only allow http/https URLs. Blocks `javascript:`, `data:`, `file:`
// and similar schemes that would execute when rendered as <a href>
// on the public landing. Returns null for invalid input — the field
// is optional, so a bad URL just means "no link".
function safeUrl(raw: unknown): string | null {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    const u = new URL(trimmed)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return trimmed.slice(0, 500)
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Admin view: all codes (including inactive), with category name for display.
  const { rows } = await pool.query(
    `SELECT
       p.id, p.category_id, p.service_name, p.service_description,
       p.code, p.discount, p.partner_url, p.expires_at,
       p.sort_order, p.is_active, p.created_at,
       c.name AS category_name, c.slug AS category_slug
     FROM promo_codes p
     LEFT JOIN promo_categories c ON c.id = p.category_id
     ORDER BY c.sort_order NULLS LAST, p.sort_order, p.id`
  )
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const service = String(body.service_name || '').trim()
    if (!service) return NextResponse.json({ error: 'Название сервиса обязательно' }, { status: 400 })

    const { rows } = await pool.query(
      `INSERT INTO promo_codes
         (category_id, service_name, service_description, code, discount, partner_url, expires_at, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
       RETURNING id, category_id, service_name, service_description, code, discount, partner_url, expires_at, sort_order, is_active, created_at`,
      [
        body.category_id ? Number(body.category_id) : null,
        service.slice(0, 100),
        body.service_description ? String(body.service_description).slice(0, 300) : null,
        body.code ? String(body.code).trim().slice(0, 50) : null,
        body.discount ? String(body.discount).slice(0, 100) : null,
        safeUrl(body.partner_url),
        body.expires_at || null,
        Number(body.sort_order) || 0,
      ]
    )
    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[api/admin/promo-codes] POST error:', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
