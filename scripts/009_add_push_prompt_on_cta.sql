-- Adds a toggle that controls whether the push-permission prompt is shown on
-- /sub when the visitor arrives from the "Премиум нож" landing CTA.
--
-- When TRUE: /sub shows a top banner for ~2s and auto-fires the native prompt.
-- When FALSE: /sub behaves exactly as before (no extra prompt).
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS push_prompt_on_cta BOOLEAN NOT NULL DEFAULT FALSE;
