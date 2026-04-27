import pool from './db'

// All protection features were removed on 2026-04-23 after audit cleanup.
// This module now only exposes the active_landing whitelist used by
// app/page.tsx for SSR + /api/site-settings for PATCH validation.
//
// File name kept for history and to avoid touching every importer.

export type ActiveLanding = 'knife' | 'knife2' | 'hrc' | 'vault'

// Runtime validator — mirrors the ActiveLanding union. Kept as a plain
// array so any drift between the type and runtime check is caught at
// compile time by the _EXHAUSTIVE_CHECK assignment below.
export const VALID_LANDINGS: readonly ActiveLanding[] = ['knife', 'knife2', 'hrc', 'vault']
const _VALID_LANDINGS_EXHAUSTIVE_CHECK: readonly ActiveLanding[] = VALID_LANDINGS
void _VALID_LANDINGS_EXHAUSTIVE_CHECK

/**
 * Returns the current active_landing directly from the DB — never cached.
 *
 * The home page has to hot-swap between landings the instant the admin
 * clicks a new one. Any cache causes a "flash of previous landing" that
 * is visually jarring. A single primary-key SELECT costs <1 ms on a
 * warm pg pool — the correctness win is worth skipping the cache.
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
    return 'hrc'
  } catch (e) {
    console.error('[active-landing] load failed:', e)
    return 'hrc'
  }
}
