-- Add active_landing column to site_settings
-- Values: 'promo' (первый лендинг - промокоды) | 'knife' (второй лендинг - нож)
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS active_landing TEXT NOT NULL DEFAULT 'promo'
    CHECK (active_landing IN ('promo', 'knife'));

-- Update existing row with default
UPDATE public.site_settings SET active_landing = 'promo' WHERE id = 1;
