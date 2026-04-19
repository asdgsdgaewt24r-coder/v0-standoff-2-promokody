import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// List ALL categories (including inactive) — admin needs to see
// what's hidden to toggle visibility.
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { rows } = await pool.query(
    `SELECT id, name, slug, icon, sort_order, is_active, created_at
     FROM promo_categories
     ORDER BY sort_order ASC, id ASC`
  )
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { name, slug, icon, sort_order } = await request.json()
    const cleanName = String(name || '').trim()
    const cleanSlug = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')

    if (!cleanName || !cleanSlug) {
      return NextResponse.json({ error: 'Название и slug обязательны' }, { status: 400 })
    }

    const { rows } = await pool.query(
      `INSERT INTO promo_categories (name, slug, icon, sort_order, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id, name, slug, icon, sort_order, is_active, created_at`,
      [cleanName.slice(0, 100), cleanSlug.slice(0, 50), icon ? String(icon).slice(0, 10) : null, Number(sort_order) || 0]
    )
    return NextResponse.json(rows[0])
  } catch (err: unknown) {
    // Unique-violation on slug — return friendly 409 instead of 500
    if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
      return NextResponse.json({ error: 'Slug уже используется' }, { status: 409 })
    }
    console.error('[api/admin/promo-categories] POST error:', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
