-- Security master toggles — allow enabling/disabling each protection from admin panel.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS ad_bot_blocking_enabled BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS ip_blacklist_enabled BOOLEAN NOT NULL DEFAULT TRUE;

-- datacenter_protection_enabled already exists from migration 010.

-- Ensure row exists
INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
