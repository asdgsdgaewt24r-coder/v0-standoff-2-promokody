import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSecurityToggles } from '@/lib/security-toggles'
import { invalidateDatacenterCache } from '@/lib/datacenter-cache'

// Fields that public callers (GET without admin session) are allowed to see.
// Everything else — including all security toggles — is admin-only so that
// an attacker can't probe which protections are active before an attack.
//
// `hide_referrer_enabled` is intentionally public: the client-side /sub
// page needs to know whether to wrap task URLs through /r?u=... , and
// leaking this flag doesn't help an attacker (it just controls link
// rewriting, not access).
const PUBLIC_FIELDS = new Set([
  'redirect_url',
  'active_landing',
  'push_prompt_on_cta',
  'hide_referrer_enabled',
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
  'active_landing',
  'push_prompt_on_cta',
  'protection_master_enabled',
  'ad_bot_blocking_enabled',
  'ip_blacklist_enabled',
  'datacenter_protection_enabled',
  'desktop_blocking_enabled',
  'hide_referrer_enabled',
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
    const keys = Object.keys(body).filter((k) => ALLOWED_SETTINGS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }
    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = keys.map((k) => body[k])
    await pool.query(`UPDATE site_settings SET ${fields} WHERE id = 1`, values)

    // Invalidate in-process caches so new toggle values take effect immediately.
    if (keys.some((k) => TOGGLE_KEYS.has(k))) {
      invalidateSecurityToggles()
      invalidateDatacenterCache()
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
