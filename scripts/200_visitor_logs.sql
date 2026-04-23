-- Detailed visitor logger: separate from the existing `analytics` table
-- which stores lightweight aggregated counters. This table stores one
-- row per page visit with full context needed to fight Yandex.Direct
-- click-fraud: raw IP, forwarded chain, UA, device fingerprint bits,
-- UTM (including yclid/gclid), referrer, behavioural signals, and an
-- auto-assigned label array + risk score for filtering/export.

CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id         TEXT,
  session_id         TEXT,

  -- Network
  ip                 TEXT NOT NULL,
  ip_chain           TEXT,
  country            TEXT,
  region             TEXT,
  city               TEXT,
  isp                TEXT,
  asn                TEXT,
  is_datacenter      BOOLEAN,

  -- Device / UA
  user_agent         TEXT,
  device_type        TEXT,
  browser            TEXT,
  browser_version    TEXT,
  os                 TEXT,
  os_version         TEXT,
  screen_width       INT,
  screen_height      INT,
  viewport_width     INT,
  viewport_height    INT,
  pixel_ratio        NUMERIC(4,2),
  timezone           TEXT,
  language           TEXT,
  touch_support      BOOLEAN,
  hardware_concurrency INT,

  -- Traffic source
  page_url           TEXT,
  referrer           TEXT,
  utm_source         TEXT,
  utm_medium         TEXT,
  utm_campaign       TEXT,
  utm_content        TEXT,
  utm_term           TEXT,
  yclid              TEXT,
  gclid              TEXT,
  landing_type       TEXT,

  -- Behaviour
  clicked            BOOLEAN NOT NULL DEFAULT FALSE,
  first_click_ms     INT,
  time_on_page_ms    INT,
  mouse_moves        INT NOT NULL DEFAULT 0,
  scroll_depth       INT,

  -- Classification
  labels             TEXT[] NOT NULL DEFAULT '{}',
  risk_score         INT NOT NULL DEFAULT 0,

  -- Admin flags
  is_blocked         BOOLEAN NOT NULL DEFAULT FALSE,
  notes              TEXT,

  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_created
  ON public.visitor_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_ip
  ON public.visitor_logs (ip);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_labels
  ON public.visitor_logs USING GIN (labels);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_utm_source
  ON public.visitor_logs (utm_source);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_landing
  ON public.visitor_logs (landing_type);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_session
  ON public.visitor_logs (session_id);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_risk
  ON public.visitor_logs (risk_score DESC);

-- Simple aggregation used by the admin "top offenders" block.
CREATE OR REPLACE VIEW public.visitor_logs_ip_summary AS
SELECT
  ip,
  COUNT(*)                                AS visits,
  COUNT(*) FILTER (WHERE clicked)         AS clicks,
  MAX(risk_score)                         AS max_risk,
  array_agg(DISTINCT unnest) FILTER (WHERE unnest IS NOT NULL) AS all_labels,
  MIN(created_at)                         AS first_seen,
  MAX(created_at)                         AS last_seen
FROM public.visitor_logs
LEFT JOIN LATERAL unnest(labels) ON TRUE
GROUP BY ip;
