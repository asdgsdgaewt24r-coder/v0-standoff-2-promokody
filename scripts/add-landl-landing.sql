-- Add 'landl' as valid value for active_landing in site_settings
-- First drop existing check constraint if it exists
ALTER TABLE site_settings
  DROP CONSTRAINT IF EXISTS site_settings_active_landing_check;

-- Re-add constraint with 'landl' included
ALTER TABLE site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN ('promo', 'knife', 'knife2', 'landl'));
