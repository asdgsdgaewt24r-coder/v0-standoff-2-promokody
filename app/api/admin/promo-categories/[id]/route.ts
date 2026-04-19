import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Whitelist of fields the admin can PATCH. Everything else is
// silently dropped to prevent accidental schema bypass (e.g.
// changing id/created_at).
const PATCHABLE = new Set(['name', 'slug', 'icon', 'sort_order', 'is_active'])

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
      // Light normalization to keep the DB clean.
      if (k === 'slug') values.push(String(v || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 50))
      else if (k === 'name') values.push(String(v || '').trim().slice(0, 100))
      else if (k === 'icon') values.push(v ? String(v).slice(0, 10) : null)
      else if (k === 'sort_order') values.push(Number(v) || 0)
      else if (k === 'is_active') values.push(!!v)
      else values.push(v)
    }
    if (!updates.length) return NextResponse.json({ error: 'Нечего обновлять' }, { status: 400 })

    values.push(numId)
    const { rows } = await pool.query(
      `UPDATE promo_categories SET ${updates.join(', ')}
       WHERE id = $${i}
       RETURNING id, name, slug, icon, sort_order, is_active, created_at`,
      values
    )
    if (!rows.length) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
    return NextResponse.json(rows[0])
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
      return NextResponse.json({ error: 'Slug уже используется' }, { status: 409 })
    }
    console.error('[api/admin/promo-categories PATCH]', err)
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

  // FK on promo_codes.category_id is ON DELETE SET NULL, so codes
  // become uncategorized instead of vanishing. Admin can reassign.
  await pool.query(`DELETE FROM promo_categories WHERE id = $1`, [numId])
  return NextResponse.json({ ok: true })
}
