import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/admin/visitor-logs
//
// Shared endpoint used by the admin logger UI for both on-screen
// listing and export. A single query path keeps filtering semantics
// identical between what you see and what you download.
//
// Query params (all optional):
//   from, to          ISO datetimes
//   labels            comma-separated, any-of match via `labels && $`
//   labels_all        comma-separated, all-of match via `labels @>`
//   device            mobile|tablet|desktop|bot
//   landing           knife|knife2|hrc|sub
//   country           country name (exact match)
//   utm_source        exact
//   utm_campaign      exact
//   ip                exact or prefix with trailing * (e.g. "1.2.3.*")
//   min_risk          0-100
//   clicked           'true' | 'false'
//   search            free-text match over UA, ISP, referrer
//   format            'json' | 'csv' | 'ips' (for Yandex.Direct)
//   unique_ips        'true' — dedupe by IP (only in ips/csv formats)
//   limit             defaults to 200 in JSON, 10000 in CSV/ips
//   offset            pagination in JSON
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const u = new URL(req.url)
  const format = (u.searchParams.get('format') || 'json').toLowerCase()
  const isExport = format === 'csv' || format === 'ips'

  const where: string[] = []
  const params: unknown[] = []
  const add = (clause: string, value: unknown) => {
    params.push(value)
    where.push(clause.replace('?', `$${params.length}`))
  }

  const from = u.searchParams.get('from')
  const to = u.searchParams.get('to')
  if (from) add('created_at >= ?', from)
  if (to) add('created_at <= ?', to)

  const labels = u.searchParams.get('labels')
  if (labels) add('labels && ?::text[]', labels.split(',').map((s) => s.trim()).filter(Boolean))

  const labelsAll = u.searchParams.get('labels_all')
  if (labelsAll)
    add('labels @> ?::text[]', labelsAll.split(',').map((s) => s.trim()).filter(Boolean))

  const device = u.searchParams.get('device')
  if (device) add('device_type = ?', device)

  const landing = u.searchParams.get('landing')
  if (landing) add('landing_type = ?', landing)

  const country = u.searchParams.get('country')
  if (country) add('country = ?', country)

  const utmSource = u.searchParams.get('utm_source')
  if (utmSource) add('utm_source = ?', utmSource)

  const utmCampaign = u.searchParams.get('utm_campaign')
  if (utmCampaign) add('utm_campaign = ?', utmCampaign)

  const ip = u.searchParams.get('ip')
  if (ip) {
    if (ip.endsWith('*')) add('ip LIKE ?', ip.replace(/\*/g, '%'))
    else add('ip = ?', ip)
  }

  const minRisk = u.searchParams.get('min_risk')
  if (minRisk) add('risk_score >= ?', Number(minRisk))

  const clicked = u.searchParams.get('clicked')
  if (clicked === 'true') where.push('clicked = true')
  else if (clicked === 'false') where.push('clicked = false')

  // First-touch traffic source (e.g. yandex_direct, telegram, direct).
  // Populated at insert time by classifyTrafficSource on the server.
  const trafficSource = u.searchParams.get('traffic_source')
  if (trafficSource) add('traffic_source = ?', trafficSource)

  // Referrer host substring match — lets the admin type "yandex.ru"
  // and see every visitor that arrived from any Yandex subdomain.
  const referrerHost = u.searchParams.get('referrer_host')
  if (referrerHost) add('referrer_host ILIKE ?', `%${referrerHost.replace(/^https?:\/\//, '').replace(/\/$/, '')}%`)

  // Yandex.Direct {source} macro — exact RSA placement domain injected
  // by Yandex into the landing URL. ILIKE substring so the admin can
  // start with "auto" and see all *auto.* placements.
  const adPlacement = u.searchParams.get('ad_placement')
  if (adPlacement) add('ad_placement ILIKE ?', `%${adPlacement.trim()}%`)

  // Yandex.Direct {source_type} — "search" or "context". The main
  // single-click-fraud filter: set to "context" to isolate RSA.
  const adSourceType = u.searchParams.get('ad_source_type')
  if (adSourceType) add('ad_source_type = ?', adSourceType)

  const search = u.searchParams.get('search')
  if (search) {
    // Single bound parameter reused across all 4 columns — $n can be
    // referenced multiple times in a Postgres query, which is cheaper
    // than duplicating the value.
    params.push(`%${search}%`)
    const n = params.length
    where.push(
      `(user_agent ILIKE $${n} OR isp ILIKE $${n} OR referrer ILIKE $${n} OR city ILIKE $${n})`
    )
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''

  // --- Export: plain IP list ------------------------------------
  if (format === 'ips') {
    const uniqueIps = u.searchParams.get('unique_ips') !== 'false'
    const q = `
      SELECT ${uniqueIps ? 'DISTINCT' : ''} ip
      FROM visitor_logs
      ${whereSql}
      ORDER BY ip
      LIMIT ${Math.min(Number(u.searchParams.get('limit')) || 10000, 50000)}
    `
    const { rows } = await pool.query(q, params)
    const text = rows.map((r) => r.ip).join('\n') + '\n'
    return new NextResponse(text, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="blocked-ips-${Date.now()}.txt"`,
      },
    })
  }

  // --- Export: CSV ----------------------------------------------
  if (format === 'csv') {
    const q = `
      SELECT
        created_at, ip, country, city, isp, device_type, browser, os,
        landing_type,
        traffic_source, referrer_host,
        ad_placement, ad_source_type, ad_position_type,
        ad_device_type, ad_region_name,
        ad_campaign_name, ad_ad_id, ad_keyword,
        original_referrer, original_page_url,
        original_utm_source, original_utm_medium, original_utm_campaign,
        original_yclid, original_gclid,
        utm_source, utm_medium, utm_campaign, yclid, gclid,
        referrer, risk_score, labels, clicked, first_click_ms,
        time_on_page_ms, mouse_moves, user_agent
      FROM visitor_logs
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT ${Math.min(Number(u.searchParams.get('limit')) || 10000, 100000)}
    `
    const { rows } = await pool.query(q, params)
    const header = [
      'created_at','ip','country','city','isp','device_type','browser','os',
      'landing_type',
      'traffic_source','referrer_host',
      'ad_placement','ad_source_type','ad_position_type',
      'ad_device_type','ad_region_name',
      'ad_campaign_name','ad_ad_id','ad_keyword',
      'original_referrer','original_page_url',
      'original_utm_source','original_utm_medium','original_utm_campaign',
      'original_yclid','original_gclid',
      'utm_source','utm_medium','utm_campaign','yclid','gclid',
      'referrer','risk_score','labels','clicked','first_click_ms',
      'time_on_page_ms','mouse_moves','user_agent',
    ]
    const esc = (v: unknown) => {
      if (v === null || v === undefined) return ''
      const s = Array.isArray(v) ? v.join('|') : String(v)
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const lines = [
      header.join(','),
      ...rows.map((r) => header.map((h) => esc(r[h])).join(',')),
    ]
    return new NextResponse(lines.join('\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="visitor-logs-${Date.now()}.csv"`,
      },
    })
  }

  // --- On-screen paginated JSON ---------------------------------
  const limit = Math.min(Number(u.searchParams.get('limit')) || 200, 1000)
  const offset = Number(u.searchParams.get('offset')) || 0

  const [listRes, countRes, facetsRes] = await Promise.all([
    pool.query(
      `SELECT * FROM visitor_logs ${whereSql}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}`,
      params
    ),
    pool.query(`SELECT COUNT(*)::int AS n FROM visitor_logs ${whereSql}`, params),
    // Dimension lists for filter dropdowns — unfiltered so the UI can
    // always offer every known value. Cheap because of the existing
    // btree + GIN indexes on each column.
    pool.query(
      `SELECT
         (SELECT array_agg(DISTINCT label) FROM visitor_logs, unnest(labels) AS label) AS all_labels,
         (SELECT array_agg(DISTINCT country) FROM visitor_logs WHERE country IS NOT NULL) AS countries,
         (SELECT array_agg(DISTINCT utm_source) FROM visitor_logs WHERE utm_source IS NOT NULL) AS sources,
         (SELECT array_agg(DISTINCT utm_campaign) FROM visitor_logs WHERE utm_campaign IS NOT NULL) AS campaigns,
         (SELECT array_agg(DISTINCT landing_type) FROM visitor_logs WHERE landing_type IS NOT NULL) AS landings`
    ).catch(() => ({ rows: [{ all_labels: [], countries: [], sources: [], campaigns: [], landings: [] }] })),
  ])

  return NextResponse.json({
    total: countRes.rows[0]?.n ?? 0,
    limit,
    offset,
    rows: listRes.rows,
    facets: facetsRes.rows[0] || {},
  })
}
