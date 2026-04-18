import pool from './db'
import { normalizeIp } from './normalize-ip'

/**
 * In-memory cache of the ip_blacklist table.
 *
 * The blacklist is almost always < 10k entries (a human admin manages it),
 * so we load the whole thing into a Set<string> and do O(1) lookups on the
 * hot path instead of a DB roundtrip per request.
 *
 * Refreshed every 30s automatically, and immediately whenever admin
 * adds/removes an IP (invalidateIpBlacklistCache()).
 */

const TTL_MS = 30_000

interface CacheState {
  ips: Set<string>
  loadedAt: number
}

let cache: CacheState | null = null
let inFlight: Promise<CacheState> | null = null
// Generation counter — see lib/security-toggles for rationale. Prevents a
// stale in-flight fetch from overwriting a cache that was already invalidated.
let generation = 0

async function loadFromDb(): Promise<CacheState> {
  try {
    const { rows } = await pool.query<{ ip_address: string }>(
      `SELECT ip_address FROM ip_blacklist`
    )
    const ips = new Set<string>()
    for (const row of rows) {
      // Normalize on load so `::ffff:1.2.3.4` and `1.2.3.4` always map to
      // the same canonical form used by getIpFromHeaders().
      const canonical = normalizeIp(row.ip_address) || row.ip_address
      ips.add(canonical)
    }
    return { ips, loadedAt: Date.now() }
  } catch (e) {
    console.error('[ip-blacklist-cache] load failed:', e)
    return { ips: new Set(), loadedAt: Date.now() }
  }
}

async function getState(): Promise<CacheState> {
  const now = Date.now()
  if (cache && now - cache.loadedAt < TTL_MS) return cache
  if (inFlight) return inFlight
  const startGen = generation
  // Capture `p` so the `.then` only clears `inFlight` if it still points at
  // OUR promise. Without this, a stale load resolving after an invalidation
  // would null out the NEW in-flight load, causing subsequent requests to
  // start redundant DB queries (thundering herd on toggle-heavy admin use).
  const p: Promise<CacheState> = loadFromDb().then((fresh) => {
    if (startGen === generation) cache = fresh
    if (inFlight === p) inFlight = null
    return fresh
  })
  inFlight = p
  return p
}

// Eagerly warm the cache at module load so the FIRST request after
// pm2 restart doesn't pay the DB roundtrip. Runs once, fire-and-forget.
// This is NOT stale-while-revalidate — every TTL expiry still blocks on
// a fresh DB read so admin changes (new bans) take effect within 30s
// even without explicit invalidation. No visitor ever sees outdated data.
void getState()

/**
 * Hot-path check — O(1) in-memory lookup.
 * Returns true if the given IP (already normalized by getIpFromHeaders) is
 * on the manual blacklist.
 */
export async function isIpBlacklisted(ip: string | null): Promise<boolean> {
  if (!ip) return false
  const state = await getState()
  return state.ips.has(ip)
}

/**
 * Admin-only diagnostic helper. Returns cache size + last load time so the
 * admin panel can show "cache contains N entries, loaded Xs ago".
 */
export async function getIpBlacklistCacheInfo() {
  const state = await getState()
  return { size: state.ips.size, loadedAt: state.loadedAt }
}

/**
 * Call after any admin-side mutation of ip_blacklist so the change takes
 * effect immediately across all hot-path requests.
 */
export function invalidateIpBlacklistCache() {
  cache = null
  inFlight = null
  generation++
}
