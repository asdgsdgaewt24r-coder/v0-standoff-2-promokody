-- Migration 025: Big cleanup (2026-04-23)
--
-- Removes every landing and protection feature that's no longer used:
--
-- Landings removed: promo, knife111, promocodes, gamelend1, onewin
-- Landings kept: knife, knife2, hrc
--
-- Protection stack removed in full:
--   * site_settings protection/toggle columns
--   * ip_blacklist, datacenter_ranges, protection_log tables
--   * promo_codes, promo_categories, top_apps tables
--
-- Kept:
--   * admin_users, admin_sessions, admin_login_attempts  (auth + login log)
--   * site_settings (only redirect_url, active_landing, push_prompt_on_cta)
--   * analytics, reviews, push_subscriptions, push_notifications
--   * sub_tasks, completion_screen, hrc_settings, short_links
--
-- Safe to re-run: every DROP / ALTER uses IF EXISTS.

BEGIN;

-- 1. Normalize stray active_landing values BEFORE we tighten the CHECK.
--    Anything that's not knife/knife2/hrc is coerced to hrc so the
--    CHECK constraint below can be applied without violations.
UPDATE site_settings
SET active_landing = 'hrc'
WHERE active_landing NOT IN ('knife', 'knife2', 'hrc')
   OR active_landing IS NULL;

-- 2. Drop the old CHECK constraint (name from migration 022) and add
--    a fresh one with only the three landings we actually keep.
ALTER TABLE site_settings
  DROP CONSTRAINT IF EXISTS site_settings_active_landing_check;

ALTER TABLE site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN ('knife', 'knife2', 'hrc'));

-- 3. Drop every protection / onewin column from site_settings.
ALTER TABLE site_settings DROP COLUMN IF EXISTS protection_master_enabled;
ALTER TABLE site_settings DROP COLUMN IF EXISTS ad_bot_blocking_enabled;
ALTER TABLE site_settings DROP COLUMN IF EXISTS ip_blacklist_enabled;
ALTER TABLE site_settings DROP COLUMN IF EXISTS datacenter_protection_enabled;
ALTER TABLE site_settings DROP COLUMN IF EXISTS desktop_blocking_enabled;
ALTER TABLE site_settings DROP COLUMN IF EXISTS reg_redirect_url;

-- 4. Drop every protection / catalog table we no longer use.
DROP TABLE IF EXISTS protection_log  CASCADE;
DROP TABLE IF EXISTS ip_blacklist    CASCADE;
DROP TABLE IF EXISTS datacenter_ranges CASCADE;
DROP TABLE IF EXISTS promo_codes     CASCADE;
DROP TABLE IF EXISTS promo_categories CASCADE;
DROP TABLE IF EXISTS top_apps        CASCADE;

-- 5. Purge analytics rows that point at removed landings. We keep the
--    table itself — it's still used for the active knife/knife2/hrc
--    traffic — but nuke historical rows so the dashboard stays clean.
DELETE FROM analytics
WHERE landing_type NOT IN ('knife', 'knife2', 'hrc')
   OR landing_type IS NULL;

COMMIT;
