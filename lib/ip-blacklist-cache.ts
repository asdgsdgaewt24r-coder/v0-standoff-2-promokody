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

  // Fresh cache — instant return.
  if (cache && now - cache.loadedAt < TTL_MS) return cache

  // Stale-while-revalidate: we have an old cache, return it NOW and let
  // the refresh happen in the background. This is the key to keeping
  // the hot path non-blocking — no visitor ever waits for a DB query
  // on the landing page after the first warmup. Previously every TTL
  // expiry (every 30s) caused a thundering herd of requests to block
  // on the DB fetch.
  if (cache) {
    if (!inFlight) {
      const startGen = generation
      inFlight = loadFromDb().then((fresh) => {
        if (startGen === generation) cache = fresh
        inFlight = null
        return fresh
      })
      // Silence the unawaited promise — background refresh, we return stale.
      inFlight.catch(() => {})
    }
    return cache
  }

  // Cold start — no cache yet, we MUST wait for the first load.
  if (inFlight) return inFlight
  const startGen = generation
  inFlight = loadFromDb().then((fresh) => {
    if (startGen === generation) cache = fresh
    inFlight = null
    return fresh
  })
  return inFlight
}

// Eagerly warm the cache at module load so the FIRST request after
// pm2 restart doesn't pay the DB roundtrip. Runs once, fire-and-forget.
// If it fails, the normal getState() fallback will retry on first use.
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
