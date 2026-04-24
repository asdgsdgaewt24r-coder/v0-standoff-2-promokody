import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/admin/placement-report
//
// Aggregates visitor_logs by Yandex.Direct `{source}` placement and returns
// per-domain CTR / bounce / risk metrics. This is the single screen the
// advertiser uses to decide which RSA placements to block.
//
// Query params (all optional):
//   days         rolling window length — default 7, max 90
//   source_type  "context" | "search" | "" (all). Default "context" because
//                only РСЯ ever has domain-level placements.
//   min_visits   hide tiny placements noise. Default 3.
//   search       substring filter on placement domain.
//
// Conversion definition:
//   A "click" in this report = visitor_logs.clicked = true, i.e. the user
//   tapped a CTA on the landing. We do NOT count push subscribes here
//   because push_subscriptions has no visitor_id linkage.
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const u = new URL(req.url)
  const days = Math.min(Math.max(Number(u.searchParams.get('days')) || 7, 1), 90)
  const sourceType = u.searchParams.get('source_type') ?? 'context'
  const minVisits = Math.max(Number(u.searchParams.get('min_visits')) || 3, 1)
  const search = (u.searchParams.get('search') || '').trim()

  // Guard against zero/negative windows which would produce an empty set
  // and confuse the UI. `$1::int * INTERVAL '1 day'` is the safest way to
  // parameterise a dynamic interval — `$1 || ' days'` would fail because
  // Postgres cannot concat integer with text without an explicit cast.
  const params: unknown[] = [days]
  const where: string[] = [
    `created_at >= NOW() - ($1::int * INTERVAL '1 day')`,
    `ad_placement IS NOT NULL`,
    `ad_placement <> ''`,
    `ad_placement <> 'none'`,
    // Exclude Yandex's own template smoke-tests which are tagged
    // "direct-template-probe" in the tracker. They otherwise show up as
    // a fake placement with high bounce rates.
    `NOT (labels && ARRAY['direct-template-probe']::text[])`,
  ]

  if (sourceType) {
    params.push(sourceType)
    where.push(`ad_source_type = $${params.length}`)
  }

  if (search) {
    params.push(`%${search.toLowerCase()}%`)
    where.push(`LOWER(ad_placement) LIKE $${params.length}`)
  }

  const whereSql = `WHERE ${where.join(' AND ')}`

  // The HAVING clause applies `min_visits` after aggregation. Using
  // COUNT(*) there is correct — we want "placements with ≥ N total
  // visits" regardless of whether those visits clicked.
  params.push(minVisits)
  const minVisitsIdx = params.length

  const q = `
    SELECT
      ad_placement                                       AS placement,
      MAX(ad_source_type)                                AS source_type,
      COUNT(*)                                           AS visits,
      COUNT(*) FILTER (WHERE clicked)                    AS clicks,
      COUNT(*) FILTER (WHERE is_datacenter)              AS datacenter_visits,
      COUNT(*) FILTER (
        WHERE labels && ARRAY['bot','suspicious','rsa-click']::text[]
          AND risk_score >= 60
      )                                                  AS suspicious_visits,
      COUNT(DISTINCT ip)                                 AS unique_ips,
      -- "bounce" = visitor left in under 3 seconds AND did not click.
      -- time_on_page_ms is written by the client before unload.
      COUNT(*) FILTER (
        WHERE COALESCE(time_on_page_ms, 0) < 3000 AND NOT clicked
      )                                                  AS bounces,
      ROUND(AVG(risk_score)::numeric, 1)                 AS avg_risk,
      MIN(created_at)                                    AS first_seen,
      MAX(created_at)                                    AS last_seen,
      -- Top-3 sample device types to help recognise scrapers-on-a-farm
      -- ("all 47 visits on mobile Chrome 120 same viewport" is a bot).
      (ARRAY_AGG(DISTINCT device_type) FILTER (WHERE device_type IS NOT NULL))[1:3]
                                                         AS devices,
      (ARRAY_AGG(DISTINCT country) FILTER (WHERE country IS NOT NULL))[1:3]
                                                         AS countries
    FROM visitor_logs
    ${whereSql}
    GROUP BY ad_placement
    HAVING COUNT(*) >= $${minVisitsIdx}
    ORDER BY visits DESC, clicks ASC
    LIMIT 500
  `

  const [{ rows }, blockedRes] = await Promise.all([
    pool.query(q, params),
    pool.query('SELECT placement FROM blocked_placements'),
  ])

  const blockedSet = new Set(
    (blockedRes.rows as { placement: string }[]).map((r) => r.placement.toLowerCase())
  )

  // Enrich each row with derived ratios so the UI doesn't have to compute
  // them (and can't accidentally display NaN on zero visits).
  const report = rows.map((r) => {
    const visits = Number(r.visits) || 0
    const clicks = Number(r.clicks) || 0
    const bounces = Number(r.bounces) || 0
    const datacenter = Number(r.datacenter_visits) || 0
    const suspicious = Number(r.suspicious_visits) || 0
    const pct = (n: number) => (visits > 0 ? Math.round((n / visits) * 1000) / 10 : 0)
    return {
      placement: r.placement as string,
      source_type: r.source_type as string | null,
      visits,
      clicks,
      unique_ips: Number(r.unique_ips) || 0,
      bounces,
      datacenter_visits: datacenter,
      suspicious_visits: suspicious,
      avg_risk: r.avg_risk ? Number(r.avg_risk) : 0,
      ctr_pct: pct(clicks),
      bounce_pct: pct(bounces),
      datacenter_pct: pct(datacenter),
      suspicious_pct: pct(suspicious),
      first_seen: r.first_seen,
      last_seen: r.last_seen,
      devices: r.devices as string[] | null,
      countries: r.countries as string[] | null,
      blocked: blockedSet.has(String(r.placement).toLowerCase()),
    }
  })

  return NextResponse.json({
    report,
    window_days: days,
    total_placements: report.length,
    blocked_count: blockedSet.size,
  })
}
