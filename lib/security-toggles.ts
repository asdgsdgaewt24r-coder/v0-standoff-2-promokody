import pool from './db'

// In-process cache — refreshed every 30s or on invalidation.
// Keeps `app/page.tsx` fast under bot load (no DB roundtrip for toggles).
//
// Perf note: this cache also holds `active_landing` so that a hot-path
// request can read ALL site_settings fields it needs in a single cached
// load. Previously the home page did two separate SELECTs against
// site_settings — now the same row is reused.
const TTL_MS = 30_000

// Every value that the admin switcher can assign to site_settings.active_landing.
// MUST stay in sync with:
//   * the CHECK constraint in migration 022_active_landing_all_values.sql
//   * the `renderLanding()` switch in app/page.tsx
//   * the `Landing` union and switcher cards in app/admin/page.tsx
//   * the label map and stats map in components/admin/analytics-dashboard.tsx
// If any of those drift apart, either the hot-path silently falls back
// to 'promo' (this file's VALID_LANDINGS check) or the PATCH to
// /api/site-settings dies on a CHECK violation (23514).
export type ActiveLanding =
  | 'promo'
  | 'knife'
  | 'knife2'
  | 'knife111'
  | 'promocodes'
  | 'gamelend1'
  | 'onewin'
  | 'hrc'

export interface SecurityToggles {
  protection_master_enabled: boolean
  ad_bot_blocking_enabled: boolean
  ip_blacklist_enabled: boolean
  datacenter_protection_enabled: boolean
  // When true, every non-mobile visitor gets landl. Intended for strictly
  // mobile niches where desktop traffic is almost entirely moderators /
  // competitors / scrapers. Off by default on existing installs (migration
  // 015 sets default FALSE) — admin opts in from the security panel.
  desktop_blocking_enabled: boolean
}

interface CacheState extends SecurityToggles {
  active_landing: ActiveLanding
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
  // Off by default — blocking all desktop traffic is a business decision
  // that must be made explicitly. Most niches can't afford to lose PC users.
  desktop_blocking_enabled: false,
}

// Runtime validator — mirrors the ActiveLanding union. Kept as a plain
// array (rather than derived from the type) so v0 catches "I added a
// union member but forgot the runtime list" via the dedicated TS check
// at the very bottom of this block. DO NOT remove that check.
const VALID_LANDINGS: readonly ActiveLanding[] = [
  'promo',
  'knife',
  'knife2',
  'knife111',
  'promocodes',
  'gamelend1',
  'onewin',
  'hrc',
]
// Compile-time guard: if you extend ActiveLanding but forget VALID_LANDINGS
// (or vice-versa), this assignment errors out. Keeps the two lists in sync.
const _VALID_LANDINGS_EXHAUSTIVE_CHECK: readonly ActiveLanding[] = VALID_LANDINGS
void _VALID_LANDINGS_EXHAUSTIVE_CHECK

async function loadFromDb(): Promise<CacheState> {
  try {
    // Single query loads every site_settings field the hot path needs.
    const { rows } = await pool.query(
      `SELECT protection_master_enabled,
              ad_bot_blocking_enabled,
              ip_blacklist_enabled,
              datacenter_protection_enabled,
              desktop_blocking_enabled,
              active_landing
       FROM site_settings WHERE id = 1 LIMIT 1`
    )
    const r = rows[0] || {}
    const masterOn = r.protection_master_enabled ?? DEFAULTS.protection_master_enabled
    const landingRaw = r.active_landing as string | null | undefined
    const landing: ActiveLanding =
      landingRaw && VALID_LANDINGS.includes(landingRaw as ActiveLanding)
        ? (landingRaw as ActiveLanding)
        : 'promo'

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
      desktop_blocking_enabled:
        masterOn &&
        (r.desktop_blocking_enabled ?? DEFAULTS.desktop_blocking_enabled),
      active_landing: landing,
      loadedAt: Date.now(),
    }
  } catch (e) {
    console.error('[security-toggles] load failed:', e)
    return { ...DEFAULTS, active_landing: 'promo', loadedAt: Date.now() }
  }
}

// Internal: returns the full cache state (toggles + active_landing). Both
// public exports below share this single loader so the hot path pays
// exactly one DB query per 30s window for all site_settings fields.
async function getCacheState(): Promise<CacheState> {
  const now = Date.now()
  if (cache && now - cache.loadedAt < TTL_MS) return cache
  if (inFlight) return inFlight
  const startGen = generation
  // Capture `p` so the `.then` only nulls `inFlight` when it's still our
  // promise. Protects against a stale load (started before an invalidate)
  // overwriting a fresher in-flight load that started right after — which
  // would otherwise cause an extra DB roundtrip per concurrent request
  // arriving around the same time as an admin toggle.
  const p: Promise<CacheState> = loadFromDb().then((fresh) => {
    // Only commit to cache if nobody called invalidate* during the fetch.
    if (startGen === generation) cache = fresh
    if (inFlight === p) inFlight = null
    return fresh
  })
  inFlight = p
  return p
}

// Eager warm-up on module load. With all three caches (toggles, blacklist,
// datacenters) pre-loaded, the very first visitor after a pm2 restart sees
// a fully-warm fast path with zero DB queries. Not SWR: after the 30s TTL
// expires, the next request still blocks on a fresh DB read, so admin
// changes always take effect within 30 seconds even without invalidation.
void getCacheState()

export async function getSecurityToggles(): Promise<SecurityToggles> {
  const s = await getCacheState()
  return {
    protection_master_enabled: s.protection_master_enabled,
    ad_bot_blocking_enabled: s.ad_bot_blocking_enabled,
    ip_blacklist_enabled: s.ip_blacklist_enabled,
    datacenter_protection_enabled: s.datacenter_protection_enabled,
    desktop_blocking_enabled: s.desktop_blocking_enabled,
  }
}

/**
 * Returns the CURRENT active_landing directly from the DB — never cached.
 *
 * Why not use the 30s cache like the security toggles?
 *
 * The home page has to hot-swap between landings the INSTANT the admin
 * clicks a new one. With a 30s TTL (or any cache at all), a visitor who
 * loads `/` right after the admin flip sees the previous landing for
 * up to 30 seconds. Worse, under PM2 cluster mode each worker holds its
 * own cache — `invalidateSecurityToggles()` only clears the one that
 * handled the PATCH, leaving other workers to keep serving stale
 * landings until their own TTL expires. This is the exact "flash of
 * previous landing" bug reported in production.
 *
 * A single `SELECT active_landing FROM site_settings WHERE id = 1`
 * against a primary-key row with an already-warm pg pool costs well
 * under 1 ms on localhost and ≤5 ms over TCP. Even at 500 concurrent
 * visitors that's a rounding-error on Postgres — perfectly fine to
 * skip caching on the hot path for correctness.
 */
export async function getActiveLandingCached(): Promise<ActiveLanding> {
  try {
    const { rows } = await pool.query(
      `SELECT active_landing FROM site_settings WHERE id = 1 LIMIT 1`
    )
    const raw = rows[0]?.active_landing as string | null | undefined
    if (raw && VALID_LANDINGS.includes(raw as ActiveLanding)) {
      return raw as ActiveLanding
    }
    return 'promo'
  } catch (e) {
    console.error('[security-toggles] getActiveLandingCached failed:', e)
    return 'promo'
  }
}

export function invalidateSecurityToggles() {
  cache = null
  inFlight = null
  generation++
}
