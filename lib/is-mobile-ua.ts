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
 *  - iOS-browser tokens (CriOS / FxiOS / EdgiOS / OPiOS / GSA) — these are
 *    ONLY emitted by third-party browsers running on iOS/iPadOS and never
 *    appear on a real macOS. Critical for iPad Chrome/Firefox/Edge in
 *    "Request Desktop Site" mode (default), where the UA starts with
 *    `Macintosh` but still contains `CriOS`/`FxiOS`/etc.
 *
 * Explicitly NOT covered (so desktop UAs are correctly identified as desktop):
 *  - Windows NT / Macintosh / X11 / Linux x86_64 — classic desktop signatures
 *  - Headless bots without mobile hints (they fall through as desktop too,
 *    which is fine — we want to block them)
 *
 * KNOWN FALSE POSITIVE — iPad Safari (NOT other iOS browsers) in "Request
 * Desktop Site" mode sends a plain Mac-Safari UA with NO iOS-specific
 * tokens at all. Those are handled by isAmbiguousIpadOrMac() + the JS
 * probe (components/ipad-mac-probe.tsx) on the next request.
 */
const MOBILE_UA_REGEX =
  /Mobile|Mobi|Android|iPhone|iPad|iPod|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini|Opera Mobi|KaiOS|Silk|CriOS|FxiOS|EdgiOS|OPiOS|GSA\//i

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
