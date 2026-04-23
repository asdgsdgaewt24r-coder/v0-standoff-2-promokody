-- 201_visitor_logs_source.sql
--
-- Extends visitor_logs with first-touch attribution fields so the
-- admin logger can show WHERE the visitor ORIGINALLY came from, even
-- if this specific log row is a subsequent internal navigation
-- (/ -> /sub -> ...). The current_* fields already exist as
-- referrer / page_url / utm_* on the base table; this migration adds
-- their "original" siblings plus a derived traffic_source label.

ALTER TABLE public.visitor_logs
  ADD COLUMN IF NOT EXISTS original_referrer     TEXT,
  ADD COLUMN IF NOT EXISTS original_page_url     TEXT,
  ADD COLUMN IF NOT EXISTS original_utm_source   TEXT,
  ADD COLUMN IF NOT EXISTS original_utm_medium   TEXT,
  ADD COLUMN IF NOT EXISTS original_utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS original_utm_content  TEXT,
  ADD COLUMN IF NOT EXISTS original_utm_term     TEXT,
  ADD COLUMN IF NOT EXISTS original_yclid        TEXT,
  ADD COLUMN IF NOT EXISTS original_gclid        TEXT,
  -- Hostname of the referrer the visitor came from, extracted server-
  -- side. `NULLIF('')` keeps empty strings as NULL so facets are clean.
  ADD COLUMN IF NOT EXISTS referrer_host         TEXT,
  -- High-level classification: yandex_direct, yandex_organic,
  -- google_ads, google_organic, vk_ads, vk_organic, telegram, email,
  -- direct, referral, social, unknown. Populated at insert time.
  ADD COLUMN IF NOT EXISTS traffic_source        TEXT;

CREATE INDEX IF NOT EXISTS idx_visitor_logs_traffic_source
  ON public.visitor_logs (traffic_source);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_referrer_host
  ON public.visitor_logs (referrer_host);

-- Mirror grants from 200 in case this migration is run as postgres.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'myuser') THEN
    EXECUTE 'GRANT ALL ON public.visitor_logs TO myuser';
  END IF;
END $$;
