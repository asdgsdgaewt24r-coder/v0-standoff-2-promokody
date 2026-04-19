import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import pool from '@/lib/db'

export const dynamic = 'force-dynamic'

// Protections removed on 2026-04-19 alongside the homepage strip-down.
// /reg is now a plain server redirect — same behaviour for every
// visitor. The analytics write is kept so the admin dashboard still
// sees conversions, but the ad-bot UA filter, desktop block, datacenter
// match, IP blacklist and iPad/Mac probe are gone. Re-add them only
// after we split gambling traffic onto dedicated burn domains that are
// never submitted to Yandex.Webmaster or Yandex.Direct — mixing them
// back onto the indexed surface is what got the previous domains banned.

// Record a server-side `click` event for every /reg hit. Fire-and-forget:
// pool.query returns a promise that the Node runtime keeps resolving
// even after we hand back a `redirect()` response to the client.
function recordRegConversion(params: {
  ua: string
  ip: string | null
  referer: string | null
  country: string | null
  city: string | null
}) {
  const { ua, ip, referer, country, city } = params

  const lower = ua.toLowerCase()
  const device = /tablet|ipad|playbook|silk/.test(lower)
    ? 'tablet'
    : /mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(lower)
      ? 'mobile'
      : 'desktop'
  const browser = lower.includes('yabrowser')
    ? 'Yandex'
    : lower.includes('firefox')
      ? 'Firefox'
      : lower.includes('edg')
        ? 'Edge'
        : lower.includes('chrome')
          ? 'Chrome'
          : lower.includes('safari')
            ? 'Safari'
            : 'Other'
  const os = lower.includes('windows')
    ? 'Windows'
    : lower.includes('mac os')
      ? 'macOS'
      : lower.includes('android')
        ? 'Android'
        : lower.includes('iphone') || lower.includes('ipad')
          ? 'iOS'
          : 'Other'

  pool
    .query(
      `INSERT INTO analytics
         (visitor_id, event_type, device_type, browser, os,
          country, city, referrer, page_url, landing_type, ip_address)
       VALUES ($1,'click',$2,$3,$4,$5,$6,$7,'/reg','onewin',$8)`,
      [
        `reg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        device,
        browser,
        os,
        country,
        city,
        referer,
        ip,
      ]
    )
    .catch((e) => console.error('[v0] /reg analytics write failed:', e))
}

// Pulls the redirect destination from site_settings on every /reg hit.
// Validates the URL protocol so a compromised admin account can't stash
// `javascript:` or `data:` URIs in the DB. Falls back through
// reg_redirect_url → redirect_url → https://google.com.
async function getRegRedirectUrl(): Promise<string> {
  try {
    const { rows } = await pool.query<{
      reg_redirect_url: string | null
      redirect_url: string | null
    }>(
      `SELECT reg_redirect_url, redirect_url FROM site_settings WHERE id = 1 LIMIT 1`
    )
    const row = rows[0]
    const url = row?.reg_redirect_url?.trim() || row?.redirect_url?.trim() || ''
    if (!url) return 'https://google.com'
    try {
      const u = new URL(url)
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'https://google.com'
      return url
    } catch {
      return 'https://google.com'
    }
  } catch {
    return 'https://google.com'
  }
}

export default async function RegPage() {
  const [h, ip] = await Promise.all([
    headers(),
    getIpFromHeaders().catch(() => null),
  ])

  // Log the click first so the INSERT is in flight before the redirect
  // response terminates the request context.
  recordRegConversion({
    ua: h.get('user-agent') || '',
    ip,
    referer: h.get('referer'),
    country: h.get('cf-ipcountry'),
    city: h.get('cf-ipcity'),
  })

  redirect(await getRegRedirectUrl())
}
