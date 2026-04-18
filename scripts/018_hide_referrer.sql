-- Adds a per-site toggle to route external task links through an
-- intermediate `/r` page that strips the HTTP Referer header.
--
-- Why not rely on window.open(url, '_blank', 'noopener,noreferrer')?
--   * In-app browsers (Instagram, TikTok, older Android WebView) do not
--     always honor `noreferrer` in the windowFeatures string.
--   * Affiliate tracker URLs 302-redirect to the final offer; the tracker
--     can set its own Referer for the final hop, leaking our domain.
--   * Modern Chrome defaults to `strict-origin-when-cross-origin` which
--     still leaks the bare origin if noreferrer isn't respected.
--
-- The /r page sets `Referrer-Policy: no-referrer` at THREE levels (HTTP
-- header, <meta>, and JS window.open) so every path produces an empty
-- Referer on the final hop.
--
-- Default FALSE — existing installs keep current behavior until the
-- operator opts in from the admin panel.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS hide_referrer_enabled BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN site_settings.hide_referrer_enabled IS
  'When true, task buttons on /sub open through /r?u=... which strips the Referer header. When false, buttons open directly (current behavior).';
