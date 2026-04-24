import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { classifyVisitor, parseUA } from '@/lib/visitor-classify'
import { classifyTrafficSource, extractHost } from '@/lib/traffic-source'

// Best-effort: X-Forwarded-For is set by nginx ("proxy_set_header
// X-Forwarded-For $proxy_add_x_forwarded_for" — already in the
// deployment nginx config). We take the leftmost hop as the true
// client IP, falling back to X-Real-IP and remote_addr.
function extractIp(req: NextRequest): { ip: string; chain: string } {
  const xff = req.headers.get('x-forwarded-for') || ''
  const xri = req.headers.get('x-real-ip') || ''
  const chain = xff || xri || ''
  const first = chain.split(',')[0]?.trim() || xri || 'unknown'
  return { ip: first, chain }
}

type GeoData = {
  country?: string
  region?: string
  city?: string
  isp?: string
  asn?: string
  isDatacenter?: boolean
}

// In-process geo cache. ip-api.com rate-limits at 45 req/min on the
// free tier; under click-fraud load (tens of visits per second) we
// would blow past that and every /api/track would stall for 600 ms
// waiting for a 429 response. Caching by IP for 24h collapses the
// actual outbound calls to once per unique IP per day.
const geoCache = new Map<string, { geo: GeoData | null; at: number }>()
const GEO_TTL_MS = 24 * 60 * 60 * 1000
const GEO_MAX_ENTRIES = 20_000

async function lookupGeo(ip: string): Promise<GeoData | null> {
  if (
    !ip || ip === 'unknown' ||
    ip.startsWith('127.') || ip.startsWith('10.') ||
    ip.startsWith('192.168.') || ip.startsWith('::') || ip === 'localhost'
  ) {
    return null
  }
  const cached = geoCache.get(ip)
  if (cached && Date.now() - cached.at < GEO_TTL_MS) return cached.geo

  // Keep the cache bounded so a scripted attack cycling IPs can't
  // exhaust memory. Drops the oldest chunk when the cap is hit.
  if (geoCache.size >= GEO_MAX_ENTRIES) {
    const cutoff = Math.floor(GEO_MAX_ENTRIES / 4)
    let i = 0
    for (const k of geoCache.keys()) {
      geoCache.delete(k)
      if (++i >= cutoff) break
    }
  }

  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 500)
  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=country,regionName,city,isp,as,hosting,proxy`,
      { signal: ctl.signal, cache: 'no-store' }
    )
    if (!res.ok) {
      // Rate-limited or upstream failure — still cache a `null` for a
      // short while so we don't hammer the service with repeat misses.
      geoCache.set(ip, { geo: null, at: Date.now() - (GEO_TTL_MS - 60_000) })
      return null
    }
    const data = await res.json()
    const geo: GeoData = {
      country: data.country || undefined,
      region: data.regionName || undefined,
      city: data.city || undefined,
      isp: data.isp || undefined,
      asn: data.as || undefined,
      isDatacenter: Boolean(data.hosting || data.proxy),
    }
    geoCache.set(ip, { geo, at: Date.now() })
    return geo
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

// POST /api/track — creates a new log row at page load and returns its
// id so the client can PATCH later (click event, time-on-page beacon).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))

    const { ip, chain } = extractIp(req)
    const ua = req.headers.get('user-agent') || ''
    const { deviceType, browser, browserVersion, os, osVersion } = parseUA(ua)

    // Geo lookup is best-effort; missing data just means no geo columns.
    const geo = await lookupGeo(ip)

    const cls = classifyVisitor({
      userAgent: ua,
      ipChain: chain,
      referrer: body.referrer,
      utmSource: body.utm_source,
      utmMedium: body.utm_medium,
      yclid: body.yclid,
      gclid: body.gclid,
      screenWidth: body.screen_width,
      screenHeight: body.screen_height,
      viewportWidth: body.viewport_width,
      viewportHeight: body.viewport_height,
      timezone: body.timezone,
      language: body.language,
      deviceType,
      hardwareConcurrency: body.hardware_concurrency,
      touchSupport: body.touch_support,
      isDatacenterIp: geo?.isDatacenter ?? null,
    })

    // Boost risk & add label when this IP has already been seen many
    // times in a short window. Uses a single fast query on the ip index.
    const { rows: recent } = await pool.query(
      `SELECT COUNT(*)::int AS n
       FROM visitor_logs
       WHERE ip = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
      [ip]
    )
    if ((recent[0]?.n ?? 0) >= 5) {
      cls.labels.push('repeat-ip')
      cls.risk = Math.min(cls.risk + 25, 100)
    }

    // First-touch attribution. If the client captured an original
    // referrer/UTM on the landing page-view (stored in sessionStorage),
    // use THOSE for traffic-source classification — they describe
    // where the user actually came from. When the row is the first
    // page-view of the session, original_* === current, so behavior
    // stays correct.
    const origReferrer = body.original_referrer ?? body.referrer ?? null
    const origUtmSource = body.original_utm_source ?? body.utm_source ?? null
    const origUtmMedium = body.original_utm_medium ?? body.utm_medium ?? null
    const origYclid = body.original_yclid ?? body.yclid ?? null
    const origGclid = body.original_gclid ?? body.gclid ?? null

    const referrerHost = extractHost(origReferrer)
    const trafficSource = classifyTrafficSource({
      referrer: origReferrer,
      utm_source: origUtmSource,
      utm_medium: origUtmMedium,
      yclid: origYclid,
      gclid: origGclid,
    })

    // Yandex.Direct dynamic macros — when present these override the
    // generic traffic-source classification with a definitive verdict.
    // source_type='context' means RSA (партнёрская сеть), 'search'
    // means Яндекс.Поиск. ad_placement is the exact RSA domain.
    if (body.ad_source_type === 'context' && body.ad_placement && body.ad_placement !== 'none') {
      // If a direct ad served in RSA brought this visitor, tag it so
      // the admin can filter for "only RSA clicks" in the logger.
      cls.labels.push('rsa-click')
    }

    // Detect Yandex.Direct moderation crawler / template smoke-tests.
    // When Direct's bot opens the raw landing template, the URL still
    // contains literal `{source}` macros. The client sanitizes them
    // before sending so the ad_* columns are NULL — but we can detect
    // this from the original page URL and tag the visit so the admin
    // can hide these from analytics. This typically happens whenever
    // an ad's tracking URL changes (every time you save the campaign).
    const rawUrlForBotCheck = String(body.original_page_url ?? body.page_url ?? '')
    if (
      rawUrlForBotCheck.includes('{source}') ||
      rawUrlForBotCheck.includes('{position_type}') ||
      rawUrlForBotCheck.includes('{campaign_name_lat}') ||
      rawUrlForBotCheck.includes('{yclid}')
    ) {
      cls.labels.push('direct-template-probe')
      // These are Yandex's own infrastructure visits — not real users.
      // Bump risk so they sort to the top of the suspicious-visits view
      // and never get counted as real RSA clicks.
      cls.risk = Math.max(cls.risk, 90)
    }

    const { rows } = await pool.query(
      `INSERT INTO visitor_logs (
         visitor_id, session_id,
         ip, ip_chain, country, region, city, isp, asn, is_datacenter,
         user_agent, device_type, browser, browser_version, os, os_version,
         screen_width, screen_height, viewport_width, viewport_height,
         pixel_ratio, timezone, language, touch_support, hardware_concurrency,
         page_url, referrer,
         utm_source, utm_medium, utm_campaign, utm_content, utm_term,
         yclid, gclid, landing_type,
         original_referrer, original_page_url,
         original_utm_source, original_utm_medium, original_utm_campaign,
         original_utm_content, original_utm_term,
         original_yclid, original_gclid,
         referrer_host, traffic_source,
         ad_placement, ad_source_type, ad_position_type,
         ad_device_type, ad_region_name,
         ad_campaign_name, ad_ad_id, ad_keyword,
         labels, risk_score
       ) VALUES (
         $1,$2,
         $3,$4,$5,$6,$7,$8,$9,$10,
         $11,$12,$13,$14,$15,$16,
         $17,$18,$19,$20,
         $21,$22,$23,$24,$25,
         $26,$27,
         $28,$29,$30,$31,$32,
         $33,$34,$35,
         $36,$37,
         $38,$39,$40,
         $41,$42,
         $43,$44,
         $45,$46,
         $47,$48,$49,
         $50,$51,
         $52,$53,$54,
         $55,$56
       ) RETURNING id`,
      [
        body.visitor_id ?? null, body.session_id ?? null,
        ip, chain || null, geo?.country ?? null, geo?.region ?? null, geo?.city ?? null, geo?.isp ?? null, geo?.asn ?? null, geo?.isDatacenter ?? null,
        ua, deviceType, browser, browserVersion || null, os, osVersion || null,
        body.screen_width ?? null, body.screen_height ?? null, body.viewport_width ?? null, body.viewport_height ?? null,
        body.pixel_ratio ?? null, body.timezone ?? null, body.language ?? null, body.touch_support ?? null, body.hardware_concurrency ?? null,
        body.page_url ?? null, body.referrer ?? null,
        body.utm_source ?? null, body.utm_medium ?? null, body.utm_campaign ?? null, body.utm_content ?? null, body.utm_term ?? null,
        body.yclid ?? null, body.gclid ?? null, body.landing_type ?? null,
        origReferrer, body.original_page_url ?? body.page_url ?? null,
        origUtmSource, origUtmMedium, body.original_utm_campaign ?? body.utm_campaign ?? null,
        body.original_utm_content ?? body.utm_content ?? null, body.original_utm_term ?? body.utm_term ?? null,
        origYclid, origGclid,
        referrerHost, trafficSource,
        body.ad_placement ?? null, body.ad_source_type ?? null, body.ad_position_type ?? null,
        body.ad_device_type ?? null, body.ad_region_name ?? null,
        body.ad_campaign_name ?? null, body.ad_ad_id ?? null, body.ad_keyword ?? null,
        cls.labels, cls.risk,
      ]
    )

    return NextResponse.json({ id: rows[0].id })
  } catch (err) {
    console.error('[track POST]', err)
    return NextResponse.json({ error: 'track failed' }, { status: 500 })
  }
}

// PATCH /api/track — incremental update from the client: click event,
// time on page, mouse-moves counter, scroll depth. Can be called from
// navigator.sendBeacon on page unload, so we use a Blob with JSON text
// as input (sendBeacon can't set custom headers reliably).
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    if (!body.id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    // Re-classify with behavioural signals and MERGE labels/risk —
    // preserving the initial fingerprint labels from POST.
    const behaviourLabels: string[] = []
    let bonus = 0
    if (typeof body.first_click_ms === 'number' && body.first_click_ms < 1500) {
      behaviourLabels.push('fast-click')
      bonus += 40
    }
    if (
      typeof body.mouse_moves === 'number' &&
      body.mouse_moves === 0 &&
      (body.time_on_page_ms ?? 0) > 2500
    ) {
      behaviourLabels.push('no-mouse')
      bonus += 25
    }
    if (
      typeof body.time_on_page_ms === 'number' &&
      body.time_on_page_ms > 0 &&
      body.time_on_page_ms < 800
    ) {
      behaviourLabels.push('insta-bounce')
      bonus += 25
    }

    await pool.query(
      `UPDATE visitor_logs
       SET clicked         = COALESCE($2, clicked),
           first_click_ms  = COALESCE($3, first_click_ms),
           time_on_page_ms = COALESCE($4, time_on_page_ms),
           mouse_moves     = COALESCE($5, mouse_moves),
           scroll_depth    = COALESCE($6, scroll_depth),
           labels          = (
             SELECT ARRAY(SELECT DISTINCT e FROM unnest(labels || $7::text[]) AS e)
           ),
           risk_score      = LEAST(risk_score + $8, 100),
           updated_at      = NOW()
       WHERE id = $1`,
      [
        body.id,
        body.clicked ?? null,
        body.first_click_ms ?? null,
        body.time_on_page_ms ?? null,
        body.mouse_moves ?? null,
        body.scroll_depth ?? null,
        behaviourLabels,
        bonus,
      ]
    )

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[track PATCH]', err)
    return NextResponse.json({ error: 'patch failed' }, { status: 500 })
  }
}
