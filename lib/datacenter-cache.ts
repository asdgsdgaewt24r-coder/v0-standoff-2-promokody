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
  if (cache && now - cache.loadedAt < TTL_MS) return cache
  if (inFlight) return inFlight
  const startGen = generation
  // See ip-blacklist-cache for full rationale: we capture `p` so that a
  // stale load resolving after an invalidation can't null out the newer
  // in-flight load belonging to a different caller.
  const p: Promise<CacheState> = loadFromDb().then((fresh) => {
    if (startGen === generation) cache = fresh
    if (inFlight === p) inFlight = null
    return fresh
  })
  inFlight = p
  return p
}

// Eager warm-up on module load. First request after pm2 restart won't
// have to wait on `SELECT ... FROM datacenter_ranges` — it'll be ready.
// Not SWR: after TTL expiry we still block on a fresh read so data stays
// consistent with whatever admin configured.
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
