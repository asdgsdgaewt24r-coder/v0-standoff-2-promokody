import pool from './db'

// In-process cache — refreshed every 30s or on invalidation.
// Keeps `app/page.tsx` fast under bot load (no DB roundtrip for toggles).
const TTL_MS = 30_000

export interface SecurityToggles {
  protection_master_enabled: boolean
  ad_bot_blocking_enabled: boolean
  ip_blacklist_enabled: boolean
  datacenter_protection_enabled: boolean
}

interface CacheState extends SecurityToggles {
  loadedAt: number
}

let cache: CacheState | null = null
let inFlight: Promise<CacheState> | null = null
// Generation counter protects against a race where an admin toggle lands
// mid-fetch: if the in-flight load was started BEFORE the invalidation,
// its stale result must NOT overwrite the cache.
let generation = 0

const DEFAULTS: SecurityToggles = {
  protection_master_enabled: true,
  ad_bot_blocking_enabled: true,
  ip_blacklist_enabled: true,
  datacenter_protection_enabled: false,
}

async function loadFromDb(): Promise<CacheState> {
  try {
    const { rows } = await pool.query(
      `SELECT protection_master_enabled,
              ad_bot_blocking_enabled,
              ip_blacklist_enabled,
              datacenter_protection_enabled
       FROM site_settings WHERE id = 1 LIMIT 1`
    )
    const r = rows[0] || {}
    const masterOn = r.protection_master_enabled ?? DEFAULTS.protection_master_enabled

    // When master is OFF — force every sub-protection OFF too.
    // app/page.tsx will skip all checks and return the normal landing.
    return {
      protection_master_enabled: masterOn,
      ad_bot_blocking_enabled:
        masterOn && (r.ad_bot_blocking_enabled ?? DEFAULTS.ad_bot_blocking_enabled),
      ip_blacklist_enabled:
        masterOn && (r.ip_blacklist_enabled ?? DEFAULTS.ip_blacklist_enabled),
      datacenter_protection_enabled:
        masterOn &&
        (r.datacenter_protection_enabled ?? DEFAULTS.datacenter_protection_enabled),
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
  const startGen = generation
  inFlight = loadFromDb().then((fresh) => {
    // Only commit to cache if nobody called invalidate* during the fetch.
    if (startGen === generation) cache = fresh
    inFlight = null
    return fresh
  })
  return inFlight
}

export function invalidateSecurityToggles() {
  cache = null
  inFlight = null
  generation++
}
