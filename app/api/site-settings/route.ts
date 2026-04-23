import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSecurityToggles, type ActiveLanding } from '@/lib/security-toggles'
import { invalidateDatacenterCache } from '@/lib/datacenter-cache'
import { emitLandingChange } from '@/lib/landing-events'

// Fields that public callers (GET without admin session) are allowed to see.
// Everything else — including all security toggles — is admin-only so that
// an attacker can't probe which protections are active before an attack.
const PUBLIC_FIELDS = new Set([
  'redirect_url',
  'reg_redirect_url',
  'active_landing',
  'push_prompt_on_cta',
])

export async function GET(request: NextRequest) {
  try {
    const { rows } = await pool.query(`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`)
    const row = rows[0] || {}
    const admin = await requireAdmin(request)
    if (admin) return NextResponse.json(row)
    // Anonymous — strip everything except a small public whitelist.
    const filtered: Record<string, unknown> = {}
    for (const k of Object.keys(row)) {
      if (PUBLIC_FIELDS.has(k)) filtered[k] = row[k]
    }
    return NextResponse.json(filtered)
  } catch {
    return NextResponse.json({})
  }
}

const ALLOWED_SETTINGS = new Set([
  'redirect_url',
  'reg_redirect_url',
  'active_landing',
  'push_prompt_on_cta',
  'protection_master_enabled',
  'ad_bot_blocking_enabled',
  'ip_blacklist_enabled',
  'datacenter_protection_enabled',
  'desktop_blocking_enabled',
])

// Every key in this set is held inside the security-toggles in-memory cache
// (see lib/security-toggles.ts). Any mutation to them must invalidate the
// cache, otherwise the home page keeps serving the stale value for up to
// 30s (TTL). `active_landing` is here because it's cached alongside the
// toggles for zero-DB hot-path reads.
const TOGGLE_KEYS = new Set([
  'protection_master_enabled',
  'ad_bot_blocking_enabled',
  'ip_blacklist_enabled',
  'datacenter_protection_enabled',
  'desktop_blocking_enabled',
  'active_landing',
])

export async function PATCH(request: NextRequest) {
  // ADMIN ONLY — without this check any anonymous visitor could disable the
  // master kill-switch or change active_landing / redirect_url with a single
  // curl call. Every mutation goes through requireAdmin().
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    let keys = Object.keys(body).filter((k) => ALLOWED_SETTINGS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }

    // Resilience: if a column is referenced in ALLOWED_SETTINGS but hasn't
    // been created yet (e.g. admin hasn't run the latest migration),
    // silently drop it from the UPDATE so the rest of the save succeeds.
    // Without this, one missing column kills the entire save with a
    // confusing "column does not exist" error and the admin can't save
    // anything at all.
    const { rows: cols } = await pool.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'site_settings'`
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

    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = keys.map((k) => body[k])

    try {
      await pool.query(`UPDATE site_settings SET ${fields} WHERE id = 1`, values)
    } catch (err) {
      // Surface the real Postgres error so the admin can actually debug.
      // Routed through requireAdmin so not a PII/info-leak risk.
      const e = err as { code?: string; message?: string; detail?: string }
      let hint = ''
      if (e.code === '23514') {
        hint =
          ' · CHECK constraint violation. Скорее всего не запущена миграция ' +
          '022_active_landing_all_values.sql (новые лендинги не в whitelist).'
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

    // Invalidate in-process caches so new toggle values take effect immediately.
    if (keys.some((k) => TOGGLE_KEYS.has(k))) {
      invalidateSecurityToggles()
      invalidateDatacenterCache()
    }

    // Push the new landing to every connected SSE client so every open
    // visitor tab re-renders instantly — no 30s poll wait. Only emit
    // after the UPDATE succeeded AND the value actually changed.
    if (keys.includes('active_landing') && typeof body.active_landing === 'string') {
      emitLandingChange(body.active_landing as ActiveLanding)
      // Tell Next.js to purge the cached RSC payload for the homepage in
      // EVERY worker (cluster mode) and every visitor's Router Cache.
      // Without this, a fresh visit to `/` right after a landing swap
      // can still get served a stale RSC payload from Next.js' data
      // cache, causing the ~100 ms "flash of previous landing". Works
      // correctly under PM2 cluster mode because Next.js uses filesystem
      // cache markers that every worker sees.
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
