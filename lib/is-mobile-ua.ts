/**
 * Returns true if the User-Agent string looks like it came from a mobile
 * device (phone or tablet). Conservative by design: ANY indication of a
 * mobile OS/browser is enough to pass as mobile. We'd rather let a
 * desktop-pretending-to-be-mobile through than block a real user.
 *
 * Regex covers:
 *  - Generic `Mobile` / `Mobi` token (Chrome/Firefox/Safari mobile all ship this)
 *  - Android (phones + tablets, even when Chrome on Android omits "Mobile")
 *  - iOS family: iPhone / iPad / iPod
 *  - Windows Phone / IEMobile
 *  - BlackBerry / BB10
 *  - Opera Mini / Opera Mobi
 *  - KaiOS (feature phones still used in parts of Asia)
 *  - Silk (Amazon Fire tablets)
 *
 * Explicitly NOT covered (so desktop UAs are correctly identified as desktop):
 *  - Windows NT / Macintosh / X11 / Linux x86_64 — classic desktop signatures
 *  - Headless bots without mobile hints (they fall through as desktop too,
 *    which is fine — we want to block them)
 *
 * KNOWN FALSE POSITIVE — iPad Safari in "Request Desktop Site" mode (the
 * default since iPadOS 13) sends a plain Mac-Safari UA with NO `iPad` or
 * `Mobile` token. Server-side we cannot distinguish those requests from
 * a real Mac without UA Client Hints (which Safari doesn't send). Affected
 * iPads will be treated as desktop. Documented in the admin panel so the
 * operator can decide whether the toggle is safe to enable for their niche.
 */
const MOBILE_UA_REGEX =
  /Mobile|Mobi|Android|iPhone|iPad|iPod|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini|Opera Mobi|KaiOS|Silk/i

export function isMobileUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return false
  return MOBILE_UA_REGEX.test(ua)
}

/**
 * Inverse helper, kept as a named export to make call sites read naturally:
 *   if (isDesktopUserAgent(ua)) redirectToDecoy()
 */
export function isDesktopUserAgent(ua: string | null | undefined): boolean {
  // Empty/missing UA → treat as desktop (bots often omit UA, and legit
  // mobile browsers always send one). This is the safer default for a
  // toggle whose intent is "block anything that isn't clearly mobile".
  if (!ua) return true
  return !MOBILE_UA_REGEX.test(ua)
}

/**
 * Detects UAs that could EITHER be a real Mac OR an iPad in desktop mode.
 * Since iPadOS 13 (2019), Safari on iPad defaults to sending a Mac UA with
 * no `iPad` or `Mobile` token — so these two are indistinguishable on the
 * server. We use this flag to route ambiguous UAs through a JS probe page
 * that checks `navigator.maxTouchPoints` (iPad=5, Mac=0) before deciding.
 *
 * Signature: contains `Macintosh` + `Safari` but NOT `Chrome`/`Chromium`/
 * `Firefox`/`FxiOS`/`Edg`/`OPR` (those are third-party browsers on a real
 * Mac — they never run on iPad, so those UAs are unambiguously desktop).
 */
const AMBIGUOUS_MAC_SAFARI =
  /Macintosh;.*Mac OS X.*Safari\//i
const NON_SAFARI_ENGINES = /Chrome|Chromium|CriOS|Firefox|FxiOS|Edg|OPR|YaBrowser/i

export function isAmbiguousIpadOrMac(ua: string | null | undefined): boolean {
  if (!ua) return false
  return AMBIGUOUS_MAC_SAFARI.test(ua) && !NON_SAFARI_ENGINES.test(ua)
}
