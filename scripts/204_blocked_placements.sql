-- ---------------------------------------------------------------------------
-- Migration 204: blocked_placements
-- ---------------------------------------------------------------------------
-- Stores a list of Yandex.Direct RSA placements that the admin has manually
-- or programmatically blocked. The admin UI exports this list on demand as
-- plain text for pasting into Директ → Библиотека → Запрещённые площадки.
--
-- We intentionally do NOT auto-propagate to Yandex — blocking happens via
-- copy-paste so the advertiser stays in control. The table also doubles as
-- a persistent note of WHY each placement was blocked (reason field).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blocked_placements (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Placement domain as reported by Yandex.Direct's {source} macro.
  -- Lowercased before insert; unique so accidental duplicates are no-ops.
  placement    TEXT NOT NULL UNIQUE,
  -- Human-readable reason ("0 конверсий за 7 дней", "80% отказов", etc).
  reason       TEXT,
  -- Auto-computed stats snapshot at the moment of blocking. Lets us show
  -- "blocked because it had X visits / Y% bounce rate" even after data
  -- ages out of the rolling window.
  stats_json   JSONB,
  -- Who blocked: "manual" (admin clicked a button) or "auto" (cron rule).
  source       TEXT NOT NULL DEFAULT 'manual',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blocked_placements_created_at
  ON public.blocked_placements(created_at DESC);
