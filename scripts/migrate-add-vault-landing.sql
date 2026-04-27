-- Migration: add 'vault' to active_landing CHECK constraint
-- Run once on production DB:
-- psql "postgresql://appuser:Пароль@localhost:5432/appdb" -f scripts/migrate-add-vault-landing.sql

-- Drop old constraint and recreate with vault included
ALTER TABLE site_settings
  DROP CONSTRAINT IF EXISTS site_settings_active_landing_check;

ALTER TABLE site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN ('knife', 'knife2', 'hrc', 'vault'));
