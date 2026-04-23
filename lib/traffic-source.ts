/**
 * Classify where a visitor actually came from, based on the first-touch
 * referrer + UTM tags + ad click IDs. Result is a stable short string
 * that we index on and expose in the admin UI.
 *
 * Resolution order (most specific wins):
 *   1. Paid click IDs  — yclid / gclid / ysclid (captures clicks even
 *      when the ad network rewrites the referrer or strips UTM)
 *   2. UTM source/medium — explicitly tagged traffic
 *   3. Referrer hostname — known networks / search engines
 *   4. Empty referrer    — "direct"
 */
export type TrafficSource =
  | 'yandex_direct'
  | 'yandex_organic'
  | 'google_ads'
  | 'google_organic'
  | 'vk_ads'
  | 'vk_organic'
  | 'telegram'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'twitter'
  | 'reddit'
  | 'email'
  | 'direct'
  | 'referral'
  | 'unknown'

export function extractHost(url?: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.hostname.replace(/^www\./, '').toLowerCase() || null
  } catch {
    return null
  }
}

export function classifyTrafficSource(params: {
  referrer?: string | null
  utm_source?: string | null
  utm_medium?: string | null
  yclid?: string | null
  gclid?: string | null
}): TrafficSource {
  const { referrer, utm_source, utm_medium, yclid, gclid } = params
  const host = extractHost(referrer) || ''
  const src = (utm_source || '').toLowerCase().trim()
  const med = (utm_medium || '').toLowerCase().trim()

  // 1. Paid click IDs — the most reliable proof of a paid click.
  if (yclid) return 'yandex_direct'
  if (gclid) return 'google_ads'

  // 2. UTM-tagged traffic.
  if (src === 'yandex' || src === 'yandex_direct' || src === 'direct')
    return /cpc|cpm|ads|paid/.test(med) ? 'yandex_direct' : 'yandex_organic'
  if (src === 'google' || src === 'google_ads' || src === 'adwords')
    return /cpc|cpm|ads|paid/.test(med) ? 'google_ads' : 'google_organic'
  if (src === 'vk' || src === 'vkontakte' || src === 'vk_ads')
    return /cpc|cpm|ads|paid/.test(med) ? 'vk_ads' : 'vk_organic'
  if (src === 'telegram' || src === 'tg') return 'telegram'
  if (src === 'facebook' || src === 'fb') return 'facebook'
  if (src === 'instagram' || src === 'ig') return 'instagram'
  if (src === 'tiktok') return 'tiktok'
  if (src === 'youtube' || src === 'yt') return 'youtube'
  if (med === 'email' || src === 'email' || src === 'newsletter') return 'email'

  // 3. Referrer hostname matching.
  if (!host) return 'direct'

  // Yandex — separate paid vs organic by path markers on the referrer.
  if (/\byandex\.(ru|com|by|kz|ua|uz|tm)$/.test(host) || host.endsWith('.yandex.ru')) {
    // an.yandex.ru / avatars.mds.yandex.net = ad network impression
    if (host.startsWith('an.yandex') || host.includes('awaps')) return 'yandex_direct'
    return 'yandex_organic'
  }
  if (host.endsWith('ya.ru')) return 'yandex_organic'

  // Google
  if (/\bgoogle\.[a-z.]+$/.test(host)) {
    if (host.startsWith('googleads') || host.includes('googlesyndication')) return 'google_ads'
    return 'google_organic'
  }
  if (host === 'googleusercontent.com' || host.endsWith('.googleusercontent.com'))
    return 'google_organic'

  // VK
  if (host === 'vk.com' || host.endsWith('.vk.com') || host === 'vk.ru' || host === 'vkontakte.ru')
    return 'vk_organic'
  if (host === 'vk.cc' || host === 'vk.link') return 'vk_organic'

  // Telegram
  if (host === 't.me' || host === 'telegram.me' || host === 'telegram.org') return 'telegram'

  // Social
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.com')
    return 'facebook'
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram'
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok'
  if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be')
    return 'youtube'
  if (host === 'twitter.com' || host === 'x.com' || host.endsWith('.twitter.com'))
    return 'twitter'
  if (host === 'reddit.com' || host.endsWith('.reddit.com')) return 'reddit'

  // Search engines not covered above -> organic, rest -> referral.
  if (host === 'bing.com' || host.endsWith('.bing.com')) return 'google_organic'
  if (host === 'duckduckgo.com') return 'google_organic'
  if (host.includes('mail.ru') || host.includes('go.mail.ru')) return 'yandex_organic'

  return 'referral'
}

export function trafficSourceLabel(s: TrafficSource | string | null | undefined): string {
  switch (s) {
    case 'yandex_direct':   return 'Яндекс.Директ'
    case 'yandex_organic':  return 'Яндекс (поиск)'
    case 'google_ads':      return 'Google Ads'
    case 'google_organic':  return 'Google (поиск)'
    case 'vk_ads':          return 'VK реклама'
    case 'vk_organic':      return 'VK'
    case 'telegram':        return 'Telegram'
    case 'facebook':        return 'Facebook'
    case 'instagram':       return 'Instagram'
    case 'tiktok':          return 'TikTok'
    case 'youtube':         return 'YouTube'
    case 'twitter':         return 'X / Twitter'
    case 'reddit':          return 'Reddit'
    case 'email':           return 'Email'
    case 'direct':          return 'Прямой заход'
    case 'referral':        return 'Реферал'
    case 'unknown':
    default:                return 'Неизвестно'
  }
}
