import pool from './db'

// In-process cache — refreshed every 30s or on invalidation.
// Keeps `app/page.tsx` fast under bot load (no DB roundtrip for toggles).
const TTL_MS = 30_000

export interface SecurityToggles {
  ad_bot_blocking_enabled: boolean
  ip_blacklist_enabled: boolean
  datacenter_protection_enabled: boolean
}

interface CacheState extends SecurityToggles {
  loadedAt: number
}

let cache: CacheState | null = null
let inFlight: Promise<CacheState> | null = null

const DEFAULTS: SecurityToggles = {
  ad_bot_blocking_enabled: true,
  ip_blacklist_enabled: true,
  datacenter_protection_enabled: false,
}

async function loadFromDb(): Promise<CacheState> {
  try {
    const { rows } = await pool.query(
      `SELECT ad_bot_blocking_enabled, ip_blacklist_enabled, datacenter_protection_enabled
       FROM site_settings WHERE id = 1 LIMIT 1`
    )
    const r = rows[0] || {}
    return {
      ad_bot_blocking_enabled: r.ad_bot_blocking_enabled ?? DEFAULTS.ad_bot_blocking_enabled,
      ip_blacklist_enabled: r.ip_blacklist_enabled ?? DEFAULTS.ip_blacklist_enabled,
      datacenter_protection_enabled:
        r.datacenter_protection_enabled ?? DEFAULTS.datacenter_protection_enabled,
      loadedAt: Date.now(),
    }
  } catch (e) {
    console.error('[security-toggles] load failed:', e)
    return { ...DEFAULTS, loadedAt: Date.now() }
  }
}

export async function getSecurityToggles(): Promise<SecurityToggles> {
  const now = Date.now()
  if (cache && now - cache.loadedAt < TTL_MS) return cache
  if (inFlight) return inFlight
  inFlight = loadFromDb().then((fresh) => {
    cache = fresh
    inFlight = null
    return fresh
  })
  return inFlight
}

export function invalidateSecurityToggles() {
  cache = null
  inFlight = null
}
