import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// How long a row stays in the log. 30 days is a good forensic window
// without letting the table grow unbounded. Rows older than this are
// deleted opportunistically on every GET (see below).
const RETENTION_DAYS = 30

// Only run the cleanup on roughly 1-in-20 GETs. The admin panel refreshes
// often, and there's no reason to scan for expired rows every single time.
const CLEANUP_PROBABILITY = 0.05

// Stats bucket used by the top-of-page summary.
interface StatsRow {
  reason: string
  count: string
}

/**
 * GET /api/admin/protection-log
 *
 * Query params:
 *   - limit  (default 100, max 500)
 *   - offset (default 0)
 *   - reason ('ad_bot' | 'desktop' | 'datacenter' | 'blacklist') — filter
 *   - ip     — exact match filter
 *   - q      — free-text search over user_agent + reason_detail
 */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Opportunistic cleanup — don't block the response.
  if (Math.random() < CLEANUP_PROBABILITY) {
    void pool
      .query(
        `DELETE FROM protection_log
         WHERE blocked_at < NOW() - INTERVAL '${RETENTION_DAYS} days'`
      )
      .catch(() => {
        // Cleanup is best-effort. If it fails (table locked, etc.) we try
        // again on the next roll.
      })
  }

  const { searchParams } = new URL(request.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '100', 10) || 100, 1), 500)
  const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0)
  const reason = searchParams.get('reason')?.trim() || null
  const ip = searchParams.get('ip')?.trim() || null
  const q = searchParams.get('q')?.trim() || null

  // Build WHERE clause defensively — each filter is a separate parameterised
  // predicate, so SQL injection isn't possible even with unusual input.
  const conditions: string[] = []
  const params: unknown[] = []

  if (reason && ['ad_bot', 'desktop', 'datacenter', 'blacklist'].includes(reason)) {
    params.push(reason)
    conditions.push(`reason = $${params.length}`)
  }
  if (ip) {
    params.push(ip)
    conditions.push(`ip_address = $${params.length}`)
  }
  if (q) {
    params.push(`%${q}%`)
    conditions.push(
      `(user_agent ILIKE $${params.length} OR reason_detail ILIKE $${params.length})`
    )
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  params.push(limit)
  const limitIdx = params.length
  params.push(offset)
  const offsetIdx = params.length

  try {
    // Fetch the page + a separate COUNT + a per-reason breakdown for the
    // summary header. Three queries, but all hit small indexes.
    const [rowsRes, countRes, statsRes] = await Promise.all([
      pool.query(
        `SELECT id, blocked_at, ip_address, reason, reason_detail,
                user_agent, referer, accept_language, country, city, path
         FROM protection_log
         ${whereSql}
         ORDER BY blocked_at DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        params
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total FROM protection_log ${whereSql}`,
        // Count uses the same filters, minus limit/offset — drop the last 2.
        params.slice(0, params.length - 2)
      ),
      pool.query<StatsRow>(
        `SELECT reason, COUNT(*)::text AS count
         FROM protection_log
         WHERE blocked_at > NOW() - INTERVAL '7 days'
         GROUP BY reason`
      ),
    ])

    // Fold stats into { ad_bot: N, desktop: N, datacenter: N, blacklist: N, total: N }
    const stats7d: Record<string, number> = {
      ad_bot: 0,
      desktop: 0,
      datacenter: 0,
      blacklist: 0,
      total: 0,
    }
    for (const row of statsRes.rows) {
      const n = Number(row.count) || 0
      stats7d[row.reason] = n
      stats7d.total += n
    }

    return NextResponse.json({
      rows: rowsRes.rows,
      total: countRes.rows[0]?.total ?? 0,
      stats_7d: stats7d,
      limit,
      offset,
    })
  } catch (err) {
    console.error('[protection-log] GET failed:', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

/**
 * DELETE /api/admin/protection-log
 *
 * Query params:
 *   - all=1        — wipe the whole table
 *   - older_than=7 — delete rows older than N days
 */
export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const all = searchParams.get('all') === '1'
  const olderThan = parseInt(searchParams.get('older_than') || '0', 10)

  try {
    if (all) {
      await pool.query(`TRUNCATE TABLE protection_log RESTART IDENTITY`)
      return NextResponse.json({ deleted: 'all' })
    }

    if (olderThan > 0 && olderThan <= 365) {
      const res = await pool.query(
        `DELETE FROM protection_log
         WHERE blocked_at < NOW() - ($1 || ' days')::INTERVAL`,
        [String(olderThan)]
      )
      return NextResponse.json({ deleted: res.rowCount ?? 0 })
    }

    return NextResponse.json({ error: 'Укажи ?all=1 или ?older_than=N' }, { status: 400 })
  } catch (err) {
    console.error('[protection-log] DELETE failed:', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
