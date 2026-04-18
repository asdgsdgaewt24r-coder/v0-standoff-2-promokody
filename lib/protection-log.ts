import pool from './db'

/**
 * Why a visitor was blocked. Keep this list synced with the values used
 * in app/page.tsx — the admin UI keys its filters/styling off these
 * exact strings.
 */
export type BlockReason = 'ad_bot' | 'desktop' | 'datacenter' | 'blacklist'

export interface LogBlockParams {
  ip: string | null
  reason: BlockReason
  /** Regex source, CIDR range, admin's ban note, etc. */
  reasonDetail?: string | null
  userAgent?: string | null
  referer?: string | null
  acceptLanguage?: string | null
  /** Cloudflare / reverse-proxy supplied, optional */
  country?: string | null
  city?: string | null
  /** request.nextUrl.pathname — always '/' right now, but logged for futureproofing */
  path?: string | null
}

// --- Per-(IP+reason) dedup window -------------------------------------------
// Protects the DB from a flood: an aggressive scraper hammering the site
// 100×/sec would otherwise produce 100 INSERTs/sec, exhaust the pg pool,
// and balloon the table. With a 60s window, that same scraper generates
// at most 1 row per reason per minute — forensically equivalent, but
// orders of magnitude cheaper.
const DEDUP_WINDOW_MS = 60_000
const dedupSeen = new Map<string, number>()
// Cap the Map so a long tail of unique IPs can't grow it forever.
// 10k entries × ~120 bytes ≈ ~1.2MB peak — negligible, but bounded.
const DEDUP_MAX_ENTRIES = 10_000

function shouldLog(ip: string | null, reason: BlockReason): boolean {
  // Missing IP → always log (can't dedup what we can't key by).
  if (!ip) return true
  const key = `${ip}:${reason}`
  const now = Date.now()
  const last = dedupSeen.get(key)
  if (last !== undefined && now - last < DEDUP_WINDOW_MS) {
    return false
  }
  dedupSeen.set(key, now)

  // Occasional cleanup: if the Map got too large, drop stale entries.
  // O(n) sweep, but only runs when we cross the cap — cheap in practice.
  if (dedupSeen.size > DEDUP_MAX_ENTRIES) {
    const cutoff = now - DEDUP_WINDOW_MS
    for (const [k, t] of dedupSeen) {
      if (t < cutoff) dedupSeen.delete(k)
    }
  }

  return true
}

/**
 * Fire-and-forget: writes a row to `protection_log` WITHOUT awaiting.
 * The hot path in app/page.tsx must never wait on this.
 *
 * If the INSERT fails for any reason (table missing, pool exhausted,
 * network blip) we silently swallow the error — logging is auxiliary
 * and losing a row is preferable to showing a broken landing.
 *
 * Same (ip, reason) is logged at most once per 60s — see shouldLog().
 */
export function logBlock(params: LogBlockParams): void {
  if (!shouldLog(params.ip, params.reason)) return

  // `void` + `.catch` is deliberate: we intentionally don't return the
  // promise so nobody upstream accidentally awaits us and blocks the
  // response. The catch prevents an UnhandledPromiseRejection crash.
  void pool
    .query(
      `INSERT INTO protection_log
         (ip_address, reason, reason_detail, user_agent, referer,
          accept_language, country, city, path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        params.ip,
        params.reason,
        params.reasonDetail ?? null,
        // TEXT columns are unbounded, but long UAs / referers are almost
        // always garbage — cap to sane sizes so a single weird bot can't
        // blow up the table.
        params.userAgent ? params.userAgent.slice(0, 500) : null,
        params.referer ? params.referer.slice(0, 500) : null,
        params.acceptLanguage ? params.acceptLanguage.slice(0, 200) : null,
        params.country ? params.country.slice(0, 8) : null,
        params.city ? params.city.slice(0, 120) : null,
        params.path ? params.path.slice(0, 200) : null,
      ]
    )
    .catch((err) => {
      // Log once to the server console for ops visibility, but NEVER
      // throw. Production may see this if migration 016 hasn't been run
      // yet — and we don't want that to break the site.
      console.error('[protection-log] insert failed:', err?.message ?? err)
    })
}
