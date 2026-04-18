-- Master kill-switch for ALL competitor protections.
-- When FALSE, app/page.tsx skips every protection check entirely
-- (no UA regex, no IP lookup, no datacenter check) — page behaves like
-- a clean site for any visitor including ad-network moderation bots.
--
-- Default TRUE so existing behavior is preserved.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS protection_master_enabled BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE site_settings SET protection_master_enabled = TRUE WHERE id = 1;
