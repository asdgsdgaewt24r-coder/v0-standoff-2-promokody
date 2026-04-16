-- Разрешить значение 'knife111' в колонке site_settings.active_landing
-- Удаляем старый CHECK constraint (если существовал) и добавляем новый

DO $$
DECLARE
  cname text;
BEGIN
  -- Ищем существующий CHECK constraint для колонки active_landing
  SELECT conname INTO cname
  FROM pg_constraint
  WHERE conrelid = 'site_settings'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%active_landing%';

  IF cname IS NOT NULL THEN
    EXECUTE format('ALTER TABLE site_settings DROP CONSTRAINT %I', cname);
  END IF;
END $$;

ALTER TABLE site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN ('promo', 'knife', 'knife2', 'landl', 'knife111'));
