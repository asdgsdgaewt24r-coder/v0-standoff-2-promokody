-- Yandex Direct dynamic URL macros (placement / source_type / position_type /
-- device_type / region_name / keyword / etc). These values are injected by
-- Yandex itself at click time into the URL, so they are 100% reliable even
-- when `referrer` is stripped by Referrer-Policy or mobile in-app browsers.
--
-- All fields are nullable so rows from non-Direct traffic stay lean, and
-- every column uses ADD COLUMN IF NOT EXISTS so this script is safe to
-- re-run on top of an already-migrated database.

ALTER TABLE public.visitor_logs
  -- {source} — the RSA placement domain (e.g. "auto.ru", "pikabu.ru").
  -- Value "none" means the click came from Yandex Search, not RSA.
  ADD COLUMN IF NOT EXISTS ad_placement      TEXT,
  -- {source_type} — "search" | "context". Fastest way to split search
  -- traffic from RSA traffic for click-fraud analysis.
  ADD COLUMN IF NOT EXISTS ad_source_type    TEXT,
  -- {position_type} — premium / dynamic_places / other / none.
  ADD COLUMN IF NOT EXISTS ad_position_type  TEXT,
  -- {device_type} — Yandex-reported device class. Differs from our own
  -- UA-based device_type: this one is authoritative.
  ADD COLUMN IF NOT EXISTS ad_device_type    TEXT,
  -- {region_name} — geographic region of the impression as Yandex sees it.
  ADD COLUMN IF NOT EXISTS ad_region_name    TEXT,
  -- {campaign_name_lat} — transliterated campaign name, handy for grouping.
  ADD COLUMN IF NOT EXISTS ad_campaign_name  TEXT,
  -- {ad_id} — numeric ID of the specific ad creative that was clicked.
  ADD COLUMN IF NOT EXISTS ad_ad_id          TEXT,
  -- {keyword} — search phrase that triggered the impression.
  ADD COLUMN IF NOT EXISTS ad_keyword        TEXT;

-- Indexes for the two columns we filter/group by most:
--   * ad_placement — "show me all clicks from this RSA site"
--   * ad_source_type — "split search vs context for risk scoring"
CREATE INDEX IF NOT EXISTS idx_visitor_logs_ad_placement
  ON public.visitor_logs (ad_placement)
  WHERE ad_placement IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_visitor_logs_ad_source_type
  ON public.visitor_logs (ad_source_type)
  WHERE ad_source_type IS NOT NULL;
