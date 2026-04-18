/**
 * Client-side probe that distinguishes a real Mac from an iPad in
 * "Request Desktop Site" mode (the iPadOS 13+ default, where both
 * send an identical Macintosh UA).
 *
 * The probe uses `navigator.maxTouchPoints`, which is 0 on every Mac
 * (even M1/M2 with Touch Bars) and 5 on every iPad. This is the one
 * reliable differentiator — `ontouchstart`, platform strings, and
 * screen sizes are all spoofable or inconsistent, but maxTouchPoints
 * is a reflection of actual hardware capability.
 *
 * Flow:
 *   1. Server renders this component for ambiguous Mac-Safari UAs.
 *   2. Inline script runs synchronously as the HTML parses, sets a
 *      short-lived cookie `dev=t` (tablet) or `dev=d` (desktop), and
 *      triggers location.replace() so no back-button loop happens.
 *   3. On the reload, the server reads the cookie and routes:
 *        - `dev=t` → treat as mobile, show the real landing
 *        - `dev=d` → treat as desktop, show landl
 *
 * The page renders essentially nothing visible — location.replace()
 * fires before the browser finishes applying the layout's stylesheet,
 * so the flash is imperceptible on real devices.
 */
export default function IpadMacProbe() {
  const script = `
(function(){
  try {
    var isTablet = (navigator.maxTouchPoints || 0) > 1;
    var val = isTablet ? 't' : 'd';
    document.cookie = 'dev=' + val + '; path=/; max-age=120; SameSite=Lax; Secure';
    location.replace(location.pathname + location.search);
  } catch(e) {
    document.cookie = 'dev=d; path=/; max-age=120; SameSite=Lax; Secure';
    location.replace(location.pathname + location.search);
  }
})();
`.trim()

  return (
    <>
      {/* Inline synchronous script — executes during HTML parse, before
          any paint, so the user never sees a flash of this probe page. */}
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <div
          style={{
            color: '#888',
            fontFamily: 'system-ui, sans-serif',
            padding: 40,
            textAlign: 'center',
          }}
        >
          Включите JavaScript для продолжения.
        </div>
      </noscript>
    </>
  )
}
