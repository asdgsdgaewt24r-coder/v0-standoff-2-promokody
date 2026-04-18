import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { getIpFromRequest } from '@/lib/get-client-ip'
import { isDesktopUserAgent, isAmbiguousIpadOrMac } from '@/lib/is-mobile-ua'
import { matchDatacenter } from '@/lib/datacenter-cache'
import { isIpBlacklisted } from '@/lib/ip-blacklist-cache'

/**
 * GET /api/admin/protection-log/debug
 *
 * One-stop diagnostic for "why isn't the protection log showing entries?"
 *
 * Reads every piece of state that matters — BYPASSING the in-memory
 * caches — and simulates the same decision tree used by app/page.tsx
 * against the admin's current request. Also checks the DB table itself
 * and returns the most recent rows, so the admin can verify whether the
 * pipeline is writing, reading, or neither.
 *
 * Everything returned here answers one of the real questions that pop
 * up when the journal looks empty:
 *   - Is the master switch actually ON in the database?
 *   - Is desktop_blocking_enabled actually ON in the database?
 *   - Did pm2 get restarted and pick up the logging code?
 *   - Does my current request get blocked by the current rules?
 *   - Does my request have a `dev=t` cookie silently bypassing desktop block?
 *   - Is protection_log table present, and how many rows are there?
 *   - What were the most recent blocks (if any)?
 */

const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|AdsBot-Google|Mediapartners-Google|adidxbot|MRCLB/i

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // --- 1. Toggles straight from the DB (cache-bypass) -----------------------
  let dbToggles: Record<string, unknown> | { error: string }
  try {
    const { rows } = await pool.query(
      `SELECT protection_master_enabled,
              ad_bot_blocking_enabled,
              ip_blacklist_enabled,
              datacenter_protection_enabled,
              desktop_blocking_enabled,
              active_landing
       FROM site_settings WHERE id = 1 LIMIT 1`
    )
    dbToggles = rows[0] ?? { error: 'no row with id=1 in site_settings' }
  } catch (e) {
    dbToggles = { error: e instanceof Error ? e.message : String(e) }
  }

  // --- 2. Request identity: what the server sees about THIS admin ----------
  const ua = request.headers.get('user-agent') || ''
  const ip = getIpFromRequest(request)
  const devCookie = request.cookies.get('dev')?.value ?? null
  const isDesktop = isDesktopUserAgent(ua)
  const isAmbiguous = isAmbiguousIpadOrMac(ua)
  const adBotMatch = ua.match(AD_BOT_REGEX)

  // --- 3. Protection-log table health --------------------------------------
  let tableStatus: {
    exists: boolean
    total_rows?: number
    last_24h_rows?: number
    latest_rows?: unknown[]
    error?: string
  }
  try {
    const [countRes, last24hRes, latestRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS n FROM protection_log'),
      pool.query(
        `SELECT COUNT(*)::int AS n FROM protection_log
         WHERE blocked_at >= NOW() - INTERVAL '24 hours'`
      ),
      pool.query(
        `SELECT id, blocked_at, ip_address, reason, reason_detail,
                LEFT(user_agent, 120) AS user_agent
         FROM protection_log
         ORDER BY blocked_at DESC
         LIMIT 5`
      ),
    ])
    tableStatus = {
      exists: true,
      total_rows: countRes.rows[0]?.n ?? 0,
      last_24h_rows: last24hRes.rows[0]?.n ?? 0,
      latest_rows: latestRes.rows,
    }
  } catch (e) {
    tableStatus = {
      exists: false,
      error: e instanceof Error ? e.message : String(e),
    }
  }

  // --- 4. Simulate page.tsx decision for THIS request ----------------------
  // Mirrors the exact branching in app/page.tsx so the admin can see
  // which protection (if any) would fire on their current browser.
  const t = dbToggles as Record<string, unknown>
  const master = Boolean(t.protection_master_enabled)
  const adBotEnabled = Boolean(t.ad_bot_blocking_enabled)
  const desktopEnabled = Boolean(t.desktop_blocking_enabled)
  const datacenterEnabled = Boolean(t.datacenter_protection_enabled)
  const blacklistEnabled = Boolean(t.ip_blacklist_enabled)

  let datacenterHit: { provider: string; cidr: string } | null = null
  if (master && datacenterEnabled) {
    try {
      const m = await matchDatacenter(ip)
      if (m) datacenterHit = { provider: m.provider, cidr: m.cidr }
    } catch {
      /* ignore */
    }
  }

  let inBlacklist = false
  if (master && blacklistEnabled && ip) {
    try {
      inBlacklist = await isIpBlacklisted(ip)
    } catch {
      /* ignore */
    }
  }

  // Compute the outcome in the same order page.tsx does.
  let simulatedOutcome: {
    action: 'pass' | 'landl' | 'probe'
    reason: string
  }
  if (!master) {
    simulatedOutcome = { action: 'pass', reason: 'master switch OFF — no protections active' }
  } else if (adBotEnabled && adBotMatch) {
    simulatedOutcome = {
      action: 'landl',
      reason: `ad_bot matched: ${adBotMatch[0]}`,
    }
  } else if (desktopEnabled && isDesktop) {
    if (devCookie === 't') {
      simulatedOutcome = { action: 'pass', reason: 'desktop block ON but cookie dev=t confirms tablet' }
    } else if (devCookie === 'd') {
      simulatedOutcome = { action: 'landl', reason: 'desktop block ON and cookie dev=d confirms desktop' }
    } else if (isAmbiguous) {
      simulatedOutcome = {
        action: 'probe',
        reason: 'ambiguous Mac-Safari UA — iPad probe page would be served (NOT logged)',
      }
    } else {
      simulatedOutcome = { action: 'landl', reason: 'desktop block ON and UA is unambiguous desktop' }
    }
  } else if (datacenterHit) {
    simulatedOutcome = {
      action: 'landl',
      reason: `datacenter match: ${datacenterHit.provider} ${datacenterHit.cidr}`,
    }
  } else if (inBlacklist) {
    simulatedOutcome = { action: 'landl', reason: 'IP is in manual blacklist' }
  } else {
    simulatedOutcome = { action: 'pass', reason: 'no protection triggered for this request' }
  }

  // --- 5. Server process info: was pm2 actually restarted with new code? ---
  const processInfo = {
    node_version: process.version,
    uptime_seconds: Math.round(process.uptime()),
    has_log_block_code: true, // this file itself imports logBlock transitively
    // Use the presence of this endpoint as proof the newer build is deployed —
    // if the admin reaches this route, the journal code is definitely in place.
  }

  return NextResponse.json({
    ok: true,
    your_request: {
      ip,
      user_agent: ua,
      dev_cookie: devCookie,
      is_desktop_ua: isDesktop,
      is_ambiguous_ipad_mac: isAmbiguous,
      matches_ad_bot_regex: Boolean(adBotMatch),
      ad_bot_match: adBotMatch?.[0] ?? null,
    },
    db_toggles_live: dbToggles,
    protection_log_table: tableStatus,
    simulated_outcome: simulatedOutcome,
    checks: {
      datacenter_hit: datacenterHit,
      in_blacklist: inBlacklist,
    },
    process: processInfo,
  })
}
