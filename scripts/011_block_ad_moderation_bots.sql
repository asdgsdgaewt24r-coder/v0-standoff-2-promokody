-- Ad moderation bot blocker (e.g. YandexDirect, YandexAccessibilityBot).
-- When enabled, requests from these bots receive 404 so ads don't pass moderation.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS block_ad_moderation_bots BOOLEAN NOT NULL DEFAULT FALSE;

-- Per-user-agent hit counters for stats in the admin panel.
CREATE TABLE IF NOT EXISTS ad_bot_hits (
  id            BIGSERIAL PRIMARY KEY,
  user_agent    TEXT NOT NULL,
  ip_address    TEXT,
  path          TEXT,
  hit_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ad_bot_hits_hit_at ON ad_bot_hits(hit_at DESC);
