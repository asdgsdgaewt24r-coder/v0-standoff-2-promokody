import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Same safeUrl as in POST route — blocks javascript:/data:/etc.
// Admin-only surface but trivially self-XSSable without this check.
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

const PATCHABLE = new Set([
  'category_id', 'service_name', 'service_description',
  'code', 'discount', 'partner_url', 'expires_at',
  'sort_order', 'is_active',
])

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const numId = Number(id)
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: 'Bad id' }, { status: 400 })
  }

  try {
    const body = await request.json()
    const updates: string[] = []
    const values: unknown[] = []
    let i = 1
    for (const [k, v] of Object.entries(body)) {
      if (!PATCHABLE.has(k)) continue
      updates.push(`${k} = $${i++}`)
      if (k === 'service_name') values.push(String(v || '').trim().slice(0, 100))
      else if (k === 'service_description') values.push(v ? String(v).slice(0, 300) : null)
      else if (k === 'code') values.push(v ? String(v).trim().slice(0, 50) : null)
      else if (k === 'discount') values.push(v ? String(v).slice(0, 100) : null)
      else if (k === 'partner_url') values.push(safeUrl(v))
      else if (k === 'category_id') values.push(v ? Number(v) : null)
      else if (k === 'sort_order') values.push(Number(v) || 0)
      else if (k === 'is_active') values.push(!!v)
      else if (k === 'expires_at') values.push(v || null)
      else values.push(v)
    }
    if (!updates.length) return NextResponse.json({ error: 'Нечего обновлять' }, { status: 400 })

    values.push(numId)
    const { rows } = await pool.query(
      `UPDATE promo_codes SET ${updates.join(', ')}
       WHERE id = $${i}
       RETURNING id, category_id, service_name, service_description, code, discount, partner_url, expires_at, sort_order, is_active, created_at`,
      values
    )
    if (!rows.length) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[api/admin/promo-codes PATCH]', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const numId = Number(id)
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: 'Bad id' }, { status: 400 })
  }

  await pool.query(`DELETE FROM promo_codes WHERE id = $1`, [numId])
  return NextResponse.json({ ok: true })
}
