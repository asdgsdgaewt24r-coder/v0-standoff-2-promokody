import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { type ActiveLanding, VALID_LANDINGS } from '@/lib/security-toggles'
import { emitLandingChange } from '@/lib/landing-events'

// Fields that are safe to return to anonymous callers (SSR, public pages).
// Everything else is admin-only.
const PUBLIC_FIELDS = new Set([
  'redirect_url',
  'active_landing',
  'push_prompt_on_cta',
])

export async function GET(request: NextRequest) {
  try {
    const { rows } = await pool.query(`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`)
    const row = rows[0] || {}
    const admin = await requireAdmin(request)
    if (admin) return NextResponse.json(row)
    const filtered: Record<string, unknown> = {}
    for (const k of Object.keys(row)) {
      if (PUBLIC_FIELDS.has(k)) filtered[k] = row[k]
    }
    return NextResponse.json(filtered)
  } catch {
    return NextResponse.json({})
  }
}

// Only fields the admin can mutate via the panel.
// Removed on 2026-04-23: protection_master_enabled, ad_bot_blocking_enabled,
// ip_blacklist_enabled, datacenter_protection_enabled, desktop_blocking_enabled,
// reg_redirect_url — all protection/onewin stack gone.
const ALLOWED_SETTINGS = new Set(['redirect_url', 'active_landing', 'push_prompt_on_cta'])

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    let keys = Object.keys(body).filter((k) => ALLOWED_SETTINGS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }

    // Drop any referenced column that doesn't exist yet — lets a partially
    // migrated DB still save the columns that DO exist rather than failing
    // the entire UPDATE on one missing column.
    const { rows: cols } = await pool.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'site_settings'`
    )
    const existingCols = new Set(cols.map((c) => c.column_name))
    const missing = keys.filter((k) => !existingCols.has(k))
    keys = keys.filter((k) => existingCols.has(k))
    if (keys.length === 0) {
      return NextResponse.json(
        {
          error:
            'Ни одно из переданных полей не существует в таблице. ' +
            'Нужно запустить миграции: ' +
            missing.join(', '),
        },
        { status: 400 }
      )
    }

    // Validate active_landing value against the whitelist before hitting DB
    if (keys.includes('active_landing') && !VALID_LANDINGS.includes(body.active_landing as ActiveLanding)) {
      return NextResponse.json(
        { error: `active_landing must be one of: ${VALID_LANDINGS.join(', ')}` },
        { status: 400 }
      )
    }

    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = keys.map((k) => body[k])

    try {
      await pool.query(`UPDATE site_settings SET ${fields} WHERE id = 1`, values)
    } catch (err) {
      const e = err as { code?: string; message?: string; detail?: string }
      let hint = ''
      if (e.code === '23514') {
        hint = ' · CHECK constraint violation. active_landing должно быть одним из: knife, knife2, hrc.'
      } else if (e.code === '42703') {
        hint = ' · Колонка не существует. Запусти последние миграции.'
      }
      return NextResponse.json(
        {
          error: `DB error${e.code ? ` [${e.code}]` : ''}: ${e.message || 'unknown'}${hint}`,
          detail: e.detail,
        },
        { status: 500 }
      )
    }

    // Push the new landing to every connected SSE client so every open
    // visitor tab re-renders instantly — no 60s poll wait.
    if (keys.includes('active_landing') && typeof body.active_landing === 'string') {
      emitLandingChange(body.active_landing as ActiveLanding)
      // Also purge Next.js RSC cache for the homepage in every PM2 worker
      // so a fresh hit doesn't serve the previous landing's HTML.
      try {
        revalidatePath('/', 'page')
      } catch (err) {
        console.error('[site-settings] revalidatePath failed:', err)
      }
    }

    return NextResponse.json({
      success: true,
      saved: keys,
      skipped: missing.length ? missing : undefined,
    })
  } catch (err) {
    const e = err as { message?: string }
    return NextResponse.json(
      { error: `Server error: ${e.message || 'unknown'}` },
      { status: 500 }
    )
  }
}
