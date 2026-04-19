import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Only http/https URLs. Blocks javascript:/data:/file: — admin field is
// rendered as <a href> on the public landing, so sanitizing here prevents
// self-inflicted XSS from a typo or a compromised admin session.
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

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // NOTE: store_url was split into google_play_url + app_store_url in
  // migration 020. Keep this SELECT list in sync with PATCHABLE below.
  const { rows } = await pool.query(
    `SELECT id, name, category, description, rating, downloads,
            icon_url, google_play_url, app_store_url,
            platforms, sort_order, is_active, created_at, updated_at
     FROM top_apps
     ORDER BY sort_order ASC, id ASC`,
  )
  return NextResponse.json(rows)
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const name = String(body.name ?? '').trim().slice(0, 120)
    if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 })

    const { rows } = await pool.query(
      `INSERT INTO top_apps
         (name, category, description, rating, downloads,
          icon_url, google_play_url, app_store_url,
          platforms, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        name,
        String(body.category ?? 'Приложение').slice(0, 80),
        String(body.description ?? '').slice(0, 500),
        clampRating(body.rating),
        String(body.downloads ?? '').slice(0, 40),
        safeUrl(body.icon_url),
        safeUrl(body.google_play_url),
        safeUrl(body.app_store_url),
        String(body.platforms ?? 'iOS, Android').slice(0, 80),
        Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0,
        body.is_active !== false,
      ],
    )
    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[top-apps] POST failed:', err)
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
}
