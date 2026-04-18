import pool from './db'
import { parseCidr, findMatchingCidr, type ParsedCidr } from './cidr-match'

// In-process cache. Next.js keeps this across requests within the same Node process.
// Refresh interval: 30s. This means admin toggles take effect within 30s automatically.
const TTL_MS = 30_000

interface CacheState {
  enabled: boolean
  ranges: Array<ParsedCidr & { id: number; provider: string }>
  loadedAt: number
}

let cache: CacheState | null = null
let inFlight: Promise<CacheState> | null = null
// See security-toggles for rationale: prevents stale in-flight fetches from
// overwriting the cache after invalidation.
let generation = 0

async function loadFromDb(): Promise<CacheState> {
  try {
    const [settingsRes, rangesRes] = await Promise.all([
      pool.query(
        `SELECT datacenter_protection_enabled FROM site_settings WHERE id = 1 LIMIT 1`
      ),
      pool.query(
        `SELECT id, cidr, provider FROM datacenter_ranges WHERE enabled = TRUE`
      ),
    ])

    const enabled = !!settingsRes.rows[0]?.datacenter_protection_enabled
    const ranges: CacheState['ranges'] = []
    for (const row of rangesRes.rows) {
      const parsed = parseCidr(row.cidr)
      if (parsed) ranges.push({ ...parsed, id: row.id, provider: row.provider })
    }
    return { enabled, ranges, loadedAt: Date.now() }
  } catch (e) {
    console.error('[datacenter-cache] load failed:', e)
    return { enabled: false, ranges: [], loadedAt: Date.now() }
  }
}

export async function getDatacenterState(): Promise<CacheState> {
  const now = Date.now()

  // Fresh cache — instant return.
  if (cache && now - cache.loadedAt < TTL_MS) return cache

  // SWR: return stale cache immediately, refresh in background. See
  // ip-blacklist-cache.ts for the full rationale. With ~hundreds of CIDR
  // rows this matters even more — parsing them re-parsing them is not
  // free, and we don't want to pay that cost on the hot path.
  if (cache) {
    if (!inFlight) {
      const startGen = generation
      inFlight = loadFromDb().then((fresh) => {
        if (startGen === generation) cache = fresh
        inFlight = null
        return fresh
      })
      inFlight.catch(() => {})
    }
    return cache
  }

  // Cold start — must wait for first load.
  if (inFlight) return inFlight
  const startGen = generation
  inFlight = loadFromDb().then((fresh) => {
    if (startGen === generation) cache = fresh
    inFlight = null
    return fresh
  })
  return inFlight
}

// Eager warm-up on module load. First request after pm2 restart won't
// have to wait on `SELECT ... FROM datacenter_ranges` — it'll be ready.
void getDatacenterState()

export async function matchDatacenter(ip: string | null) {
  if (!ip) return null
  const state = await getDatacenterState()
  if (!state.enabled || state.ranges.length === 0) return null
  const match = findMatchingCidr(ip, state.ranges)
  if (!match) return null
  // Fire-and-forget hit counter
  const id = (match as ParsedCidr & { id: number }).id
  pool
    .query(`UPDATE datacenter_ranges SET hit_count = hit_count + 1 WHERE id = $1`, [id])
    .catch(() => {})
  return match as ParsedCidr & { id: number; provider: string }
}

/**
 * Diagnostic-only: checks if the IP is in any *loaded* datacenter range,
 * REGARDLESS of whether datacenter protection is currently enabled. Does
 * NOT increment hit_count. Used by the admin diagnostic panel so the admin
 * can see "your IP matches Yandex Cloud" even when protection is toggled off.
 */
export async function diagnoseDatacenter(ip: string | null) {
  if (!ip) return null
  const state = await getDatacenterState()
  if (state.ranges.length === 0) return null
  const match = findMatchingCidr(ip, state.ranges)
  if (!match) return null
  return match as ParsedCidr & { id: number; provider: string }
}

// Force-refresh — call after admin changes settings so new state applies instantly
export function invalidateDatacenterCache() {
  cache = null
  inFlight = null
  generation++
}
