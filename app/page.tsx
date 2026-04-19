import { headers, cookies } from 'next/headers'
import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import LandingPromocodes from '@/components/landing-promocodes'
import LandingTopApps from '@/components/landing-topapps'
import LandingOnewin from '@/components/landing-onewin'
import IpadMacProbe from '@/components/ipad-mac-probe'
import { getIpFromHeaders } from '@/lib/get-client-ip'
import { matchDatacenter } from '@/lib/datacenter-cache'
import { getSecurityToggles, getActiveLandingCached } from '@/lib/security-toggles'
import { isIpBlacklisted } from '@/lib/ip-blacklist-cache'
import { isDesktopUserAgent, isAmbiguousIpadOrMac } from '@/lib/is-mobile-ua'
import { logBlock } from '@/lib/protection-log'

export const dynamic = 'force-dynamic'

// Ad-moderation bots ONLY (they crawl landing pages during ad approval).
// Excludes general SEO/analytics crawlers (YandexMetrika, Googlebot, BingPreview,
// YandexScreenshotBot) — those must still see normal content for search
// indexation and site verification to work.
const AD_BOT_REGEX =
  /YandexDirect|YandexAccessibilityBot|AdsBot-Google|Mediapartners-Google|adidxbot|MRCLB/i

function renderLanding(landing: string) {
  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  if (landing === 'promocodes') return <LandingPromocodes />
  if (landing === 'gamelend1') return <LandingTopApps />
  if (landing === 'onewin') return <LandingOnewin />
  return <LandingPromo />
}

export default async function Home() {
  // Fast path: all hot-path state comes from in-memory caches (30s TTL).
  // Once warm, this function does ZERO DB queries for the common case.
  //
  // Perf: toggles + headers + IP are pulled in parallel — they're fully
  // independent. Previously each `await` was sequential, which added
  // ~2–5ms of unnecessary TTFB on warm paths and ~10–30ms on the first
  // request after a pm2 restart when caches are cold.
  const [toggles, h, cookieStore, ip, activeLanding] = await Promise.all([
    getSecurityToggles(),
    headers(),
    cookies(),
    getIpFromHeaders().catch(() => null),
    getActiveLandingCached(),
  ])

  // Per-landing fallback strategy. Most offers want "bad" traffic
  // (ad-moderation bots, desktops, datacenters, blacklisted IPs) to
  // see the neutral Landl page. The 1WIN offer is different: it must
  // hide its gambling branding from moderators and instead show the
  // editorial Top-100 apps catalogue — a ЯД-compliant page that looks
  // like a normal informational site. Keep this switch in ONE place
  // so every protection branch below stays in sync.
  const fallback = activeLanding === 'onewin'
    ? <LandingTopApps />
    : <LandingLandl />

  // MASTER KILL-SWITCH — when off, skip ALL protections entirely.
  // No UA inspection, no IP lookup, no datacenter check — page behaves
  // identically for every visitor (including ad-network moderators).
  // Flip this off in admin before launching ads on this domain.
  if (!toggles.protection_master_enabled) {
    return renderLanding(activeLanding)
  }

  // UA reused by both the ad-bot regex and the desktop filter below.
  const ua = h.get('user-agent') || ''

  // 0) Ad-moderation bots — straight to landl, no DB, no analytics.
  if (toggles.ad_bot_blocking_enabled) {
    const adBotMatch = ua.match(AD_BOT_REGEX)
    if (adBotMatch) {
      // Fire-and-forget — does not await, does not throw, does not delay.
      logBlock({
        ip,
        reason: 'ad_bot',
        reasonDetail: `Matched UA token: ${adBotMatch[0]}`,
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/',
      })
      return fallback
    }
  }

  // 0b) Desktop-blocking: hard gate for mobile-only niches. Runs BEFORE
  // the IP checks because it's a pure UA test — no reason to pay the
  // datacenter-cidr cost for visitors we're rejecting on UA alone.
  //
  // Special-case: iPad Safari in "Request Desktop" mode (default since
  // iPadOS 13) sends a UA indistinguishable from a real Mac. Without
  // further checks, we'd send every iPad user to landl. The fix is a
  // one-time client-side probe that reads navigator.maxTouchPoints
  // (0 on any Mac, 5 on any iPad), writes a short-lived cookie, and
  // reloads — letting us make the right call server-side on retry.
  if (toggles.desktop_blocking_enabled && isDesktopUserAgent(ua)) {
    const deviceHint = cookieStore.get('dev')?.value

    // Probe has already confirmed a real tablet → let it through as mobile.
    if (deviceHint === 't') {
      // fall through to normal routing below (datacenter / blacklist / render)
    } else if (deviceHint === 'd') {
      // Probe confirmed genuine desktop → hard-block.
      logBlock({
        ip,
        reason: 'desktop',
        reasonDetail: 'Confirmed desktop via iPad-vs-Mac JS probe',
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/',
      })
      return fallback
    } else if (isAmbiguousIpadOrMac(ua)) {
      // Ambiguous UA and no probe result yet → run the probe. The browser
      // will set the cookie and reload; this branch only ever serves the
      // tiny detection page, never real content. We do NOT log here —
      // the probe outcome will (as `desktop` if dev=d, or no log at all
      // for confirmed tablets).
      return <IpadMacProbe />
    } else {
      // Unambiguous desktop (Windows, Linux, Mac with Chrome/Firefox, etc.)
      // → block immediately, no probe needed.
      logBlock({
        ip,
        reason: 'desktop',
        reasonDetail: 'Unambiguous desktop UA',
        userAgent: ua,
        referer: h.get('referer'),
        acceptLanguage: h.get('accept-language'),
        country: h.get('cf-ipcountry'),
        city: h.get('cf-ipcity'),
        path: '/',
      })
      return fallback
    }
  }

  // 1) Datacenter / cloud provider protection (in-memory CIDR scan, no DB).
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
          path: '/',
        })
        return fallback
      }
    } catch {
      // ignore
    }
  }

  // 2) Manual IP blacklist — O(1) Set.has() against the cached table.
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
          path: '/',
        })
        return fallback
      }
    } catch {
      // ignore
    }
  }

  // 3) Normal routing — activeLanding was already resolved above.
  return renderLanding(activeLanding)
}
