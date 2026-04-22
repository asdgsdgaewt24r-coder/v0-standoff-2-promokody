-- 023_add_hrc_landing.sql
--
-- Adds the new 'hrc' landing (Standoff 2, HRC community) to the system.
-- Two changes in one migration:
--
-- 1. Extend site_settings.active_landing CHECK constraint with 'hrc' so
--    the admin can switch the homepage to it without PATCH /api/site-settings
--    dying on a CHECK violation (23514). Mirrors the 'landl'/'knife111'/...
--    extensions in migrations 007 and 022.
--
-- 2. Create hrc_settings table — single row (id = 1) storing every
--    editable string shown on the HRC landing: headings, CTA, feature
--    blocks, stats and bottom banner. The admin edits these from the
--    dedicated "HRC" tab; no redeploy needed to change marketing copy.
--
-- Idempotent: safe to re-run on a DB where it was already applied.

BEGIN;

-- 1. Drop any existing CHECK constraint on active_landing and re-add
-- with the full current whitelist including 'hrc'.
DO $drop_old$
DECLARE
  conname_ TEXT;
BEGIN
  FOR conname_ IN
    SELECT conname
      FROM pg_constraint
     WHERE conrelid = 'public.site_settings'::regclass
       AND pg_get_constraintdef(oid) ILIKE '%active_landing%'
  LOOP
    EXECUTE format('ALTER TABLE public.site_settings DROP CONSTRAINT %I', conname_);
  END LOOP;
END
$drop_old$;

ALTER TABLE public.site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN (
    'promo',
    'knife',
    'knife2',
    'landl',
    'knife111',
    'promocodes',
    'gamelend1',
    'onewin',
    'hrc'
  ));

-- 2. Table for editable HRC landing content. Single-row pattern
-- (id = 1) matching the site_settings convention. All copy is stored
-- as plain text so the admin can change wording without touching code.
CREATE TABLE IF NOT EXISTS public.hrc_settings (
  id                 INTEGER PRIMARY KEY DEFAULT 1,

  -- Hero
  badge_text         TEXT NOT NULL DEFAULT 'Standoff 2 · Сообщество',
  title_line_1       TEXT NOT NULL DEFAULT 'HRC',
  title_line_2       TEXT NOT NULL DEFAULT 'Тренируйся как про',
  subtitle           TEXT NOT NULL DEFAULT 'Клановый центр Standoff 2: гайды, спарринги, турниры и свежая мета. Всё в одном канале.',
  cta_text           TEXT NOT NULL DEFAULT 'Вступить в HRC',
  cta_url            TEXT NOT NULL DEFAULT 'https://t.me/new_stend',
  cta_note           TEXT NOT NULL DEFAULT 'Бесплатно. Без регистрации.',

  -- Stats (4 slots)
  stat_1_value       TEXT NOT NULL DEFAULT '42K',
  stat_1_label       TEXT NOT NULL DEFAULT 'Игроков в клане',
  stat_2_value       TEXT NOT NULL DEFAULT '680',
  stat_2_label       TEXT NOT NULL DEFAULT 'Матчей в неделю',
  stat_3_value       TEXT NOT NULL DEFAULT '#1',
  stat_3_label       TEXT NOT NULL DEFAULT 'В рейтинге RU',
  stat_4_value       TEXT NOT NULL DEFAULT '24/7',
  stat_4_label       TEXT NOT NULL DEFAULT 'Активный чат',

  -- Features (4 slots)
  feature_1_title    TEXT NOT NULL DEFAULT 'Ежедневные спарринги',
  feature_1_desc     TEXT NOT NULL DEFAULT 'Собранные лобби, MMR-балансер, разбор игр после каждой серии.',
  feature_2_title    TEXT NOT NULL DEFAULT 'Гайды от про-игроков',
  feature_2_desc     TEXT NOT NULL DEFAULT 'Раскладки гранат, смоки, позиционка на всех актуальных картах.',
  feature_3_title    TEXT NOT NULL DEFAULT 'Турниры с призами',
  feature_3_desc     TEXT NOT NULL DEFAULT 'Клановые кубки каждую неделю — золото, скины и место в составе.',
  feature_4_title    TEXT NOT NULL DEFAULT 'Сквад-поиск',
  feature_4_desc     TEXT NOT NULL DEFAULT 'Находи напарников своего уровня и собирай фулл-стек за минуту.',

  -- Bottom CTA
  bottom_title       TEXT NOT NULL DEFAULT 'Готов апнуть ранг?',
  bottom_subtitle    TEXT NOT NULL DEFAULT 'Присоединяйся к HRC — и перестань тащить соло.',
  bottom_cta_text    TEXT NOT NULL DEFAULT 'Открыть канал',
  bottom_cta_url     TEXT NOT NULL DEFAULT 'https://t.me/new_stend',

  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed the single row if it doesn't exist yet. DO NOTHING makes the
-- migration safe to re-run: rerunning after the admin already edited
-- copy won't overwrite their changes.
INSERT INTO public.hrc_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

COMMIT;
