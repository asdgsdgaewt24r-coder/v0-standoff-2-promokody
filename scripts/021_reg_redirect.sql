-- 021_reg_redirect.sql
--
-- Adds a dedicated `reg_redirect_url` column to site_settings for the
-- new /reg route used by the 1WIN landing (/jtfyudyhdf1d).
--
-- The existing `redirect_url` column is already consumed by /go, so we
-- keep the two flows fully independent: admins can point reg at one
-- tracker link and the generic /go at another without conflict.

BEGIN;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS reg_redirect_url TEXT NOT NULL DEFAULT '';

COMMIT;
