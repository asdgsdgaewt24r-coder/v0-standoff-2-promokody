import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

function safeUrl(raw: unknown): string {
  if (!raw || typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    const u = new URL(trimmed)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return ''
    return trimmed.slice(0, 500)
  } catch {
    return ''
  }
}

function clampRating(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(n)) return 4.5
  return Math.max(0, Math.min(5, Math.round(n * 10) / 10))
}

// Keep PATCHABLE in sync with the migration's column list. Any key the
// admin sends that isn't on this whitelist is silently ignored.
const PATCHABLE = new Set([
  'name',
  'category',
  'description',
  'rating',
  'downloads',
  'icon_url',
  'google_play_url',
  'app_store_url',
  'platforms',
  'sort_order',
  'is_active',
])

// URL-like fields must all pass through safeUrl to prevent the admin
// surface from becoming a self-inflicted XSS vector.
const URL_FIELDS = new Set(['icon_url', 'google_play_url', 'app_store_url'])

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: rawId } = await ctx.params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'bad_id' }, { status: 400 })
  }

  try {
    const body = await request.json()
    const sets: string[] = []
    const values: unknown[] = []
    let i = 1
    for (const [k, v] of Object.entries(body)) {
      if (!PATCHABLE.has(k)) continue
      sets.push(`${k} = $${i++}`)
      if (k === 'rating') values.push(clampRating(v))
      else if (URL_FIELDS.has(k)) values.push(safeUrl(v))
      else if (k === 'is_active') values.push(v !== false)
      else if (k === 'sort_order') values.push(Number.isFinite(Number(v)) ? Number(v) : 0)
      else values.push(String(v ?? '').slice(0, 500))
    }
    if (!sets.length) return NextResponse.json({ error: 'empty_patch' }, { status: 400 })
    sets.push(`updated_at = NOW()`)
    values.push(id)

    const { rows } = await pool.query(
      `UPDATE top_apps SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`,
      values,
    )
    if (!rows.length) return NextResponse.json({ error: 'not_found' }, { status: 404 })
    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[top-apps] PATCH failed:', err)
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: rawId } = await ctx.params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'bad_id' }, { status: 400 })
  }
  await pool.query(`DELETE FROM top_apps WHERE id = $1`, [id])
  return NextResponse.json({ ok: true })
}
