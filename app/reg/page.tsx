import { headers, cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import LandingTopApps from '@/components/landing-topapps'
import IpadMacProbe from '@/components/ipad-mac-probe'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { matchDatacenter } from '@/lib/datacenter-cache'
import { getSecurityToggles } from '@/lib/security-toggles'
import { isIpBlacklisted } from '@/lib/ip-blacklist-cache'
import { isDesktopUserAgent, isAmbiguousIpadOrMac } from '@/lib/is-mobile-ua'
import { logBlock } from '@/lib/protection-log'
import pool from '@/lib/db'

export const dynamic = 'force-dynamic'

// Same ad-moderation regex as the homepage — we want this route to look
// identical to the main landing from a moderator's perspective.
const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|AdsBot-Google|Mediapartners-Google|adidxbot|MRCLB/i

// The block screen shown to bots, datacenter IPs, blacklisted IPs, and
// desktop visitors. Per the user's spec, we show the top-100 apps landing
// here so any moderator crawling /reg sees a safe, whitelist-compliant
// page instead of a gambling redirect.
function RegFallback() {
  return <LandingTopApps />
}

// Record a server-side `click` event for visitors who pass the whole
// security stack. Client-side sendBeacon from the 1WIN landing covers
// most of the funnel, but this server-side write guarantees we have a
// row for every conversion — even when a visitor hits /reg directly
// (deep link, shared URL) and never ran the client-side tracker.
// Fire-and-forget: don't block the redirect on the INSERT.
function recordRegConversion(params: {
  ua: string
  ip: string | null
  referer: string | null
  country: string | null
  city: string | null
}) {
  const { ua, ip, referer, country, city } = params

  // Mini UA parser mirrors /api/analytics so slices stay comparable.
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

// Read the redirect target from site_settings. This is NOT cached with
// the security toggles because the /reg hot path is much less frequent
// than /, and we want admins to see changes instantly without a 30s TTL
// lag. Falls back to the generic redirect_url if reg_redirect_url is
// empty, and finally to google.com if both are empty.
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
    // Only allow http/https — never follow `javascript:` / `data:` from DB.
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
  const [toggles, h, cookieStore, ip] = await Promise.all([
    getSecurityToggles(),
    headers(),
    cookies(),
    getIpFromHeaders().catch(() => null),
  ])

  // If protections are globally off, send straight through.
  if (!toggles.protection_master_enabled) {
    redirect(await getRegRedirectUrl())
  }

  const ua = h.get('user-agent') || ''

  // 1) Ad-bot UA filter
  if (toggles.ad_bot_blocking_enabled) {
    const adBotMatch = ua.match(AD_BOT_REGEX)
    if (adBotMatch) {
      logBlock({
        ip,
        reason: 'ad_bot',
        reasonDetail: `Matched UA token: ${adBotMatch[0]}`,
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/reg',
      })
      return <RegFallback />
    }
  }

  // 2) Desktop blocking with iPad-vs-Mac probe — mirrors the homepage logic.
  if (toggles.desktop_blocking_enabled && isDesktopUserAgent(ua)) {
    const deviceHint = cookieStore.get('dev')?.value
    if (deviceHint === 't') {
      // confirmed tablet → fall through
    } else if (deviceHint === 'd') {
      logBlock({
        ip,
        reason: 'desktop',
        reasonDetail: 'Confirmed desktop via iPad-vs-Mac JS probe',
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/reg',
      })
      return <RegFallback />
    } else if (isAmbiguousIpadOrMac(ua)) {
      return <IpadMacProbe />
    } else {
      logBlock({
        ip,
        reason: 'desktop',
        reasonDetail: 'Unambiguous desktop UA',
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/reg',
      })
      return <RegFallback />
    }
  }

  // 3) Datacenter CIDR match
  if (toggles.datacenter_protection_enabled) {
    try {
      const match = await matchDatacenter(ip)
      if (match) {
        logBlock({
          ip,
          reason: 'datacenter',
          reasonDetail: `${match.provider} (${match.cidr})`,
          userAgent: ua,
          referer: h.get('referer'),
          acceptLanguage: h.get('accept-language'),
          country: h.get('cf-ipcountry'),
          city: h.get('cf-ipcity'),
          path: '/reg',
        })
        return <RegFallback />
      }
    } catch {
      // ignore
    }
  }

  // 4) Manual blacklist
  if (toggles.ip_blacklist_enabled && ip) {
    try {
      if (await isIpBlacklisted(ip)) {
        logBlock({
          ip,
          reason: 'blacklist',
          reasonDetail: 'IP is in manual blacklist',
          userAgent: ua,
          referer: h.get('referer'),
          acceptLanguage: h.get('accept-language'),
          country: h.get('cf-ipcountry'),
          city: h.get('cf-ipcity'),
          path: '/reg',
        })
        return <RegFallback />
      }
    } catch {
      // ignore
    }
  }

  // Clean visitor — log the conversion and forward to the tracker URL.
  // Record first so the INSERT is in flight before the redirect response
  // closes the request context. pool.query returns a promise that keeps
  // running on the Node side regardless of this request's lifecycle.
  recordRegConversion({
    ua,
    ip,
    referer: h.get('referer'),
    country: h.get('cf-ipcountry'),
    city: h.get('cf-ipcity'),
  })

  redirect(await getRegRedirectUrl())
}
