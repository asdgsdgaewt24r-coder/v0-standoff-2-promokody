import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { invalidateSecurityToggles } from '@/lib/security-toggles'
import { invalidateDatacenterCache } from '@/lib/datacenter-cache'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`)
    return NextResponse.json(rows[0] || {})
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
])

const TOGGLE_KEYS = new Set([
  'protection_master_enabled',
  'ad_bot_blocking_enabled',
  'ip_blacklist_enabled',
  'datacenter_protection_enabled',
])

export async function PATCH(request: NextRequest) {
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
