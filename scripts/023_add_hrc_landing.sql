-- 023_add_hrc_landing.sql
-- Добавляет лендинг 'hrc' в систему

BEGIN;

-- Удаляем старый CHECK constraint и добавляем новый с 'hrc'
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

-- Таблица настроек
CREATE TABLE IF NOT EXISTS public.hrc_settings (
  id                 INTEGER PRIMARY KEY DEFAULT 1,

  badge_text         TEXT NOT NULL DEFAULT 'Мобильный шутер · Гайды',
  title_line_1       TEXT NOT NULL DEFAULT 'GamePortal',
  title_line_2       TEXT NOT NULL DEFAULT 'Стань лучшим игроком',
  subtitle           TEXT NOT NULL DEFAULT 'Открытый ресурс с актуальными материалами: тактики, разборы, советы от опытных игроков.',
  cta_text           TEXT NOT NULL DEFAULT 'Перейти в канал',
  cta_url            TEXT NOT NULL DEFAULT 'https://t.me/global_news_so2',
  cta_note           TEXT NOT NULL DEFAULT 'Открытый доступ',

  stat_1_value       TEXT NOT NULL DEFAULT '50K+',
  stat_1_label       TEXT NOT NULL DEFAULT 'Читателей',
  stat_2_value       TEXT NOT NULL DEFAULT '1200',
  stat_2_label       TEXT NOT NULL DEFAULT 'Публикаций',
  stat_3_value       TEXT NOT NULL DEFAULT 'ТОП',
  stat_3_label       TEXT NOT NULL DEFAULT 'Рейтинг',
  stat_4_value       TEXT NOT NULL DEFAULT '24ч',
  stat_4_label       TEXT NOT NULL DEFAULT 'Поддержка',

  feature_1_title    TEXT NOT NULL DEFAULT 'Тактические разборы',
  feature_1_desc     TEXT NOT NULL DEFAULT 'Детальный анализ позиций, точек и стратегий на популярных локациях.',
  feature_2_title    TEXT NOT NULL DEFAULT 'Обучающие материалы',
  feature_2_desc     TEXT NOT NULL DEFAULT 'Пошаговые инструкции для игроков любого уровня подготовки.',
  feature_3_title    TEXT NOT NULL DEFAULT 'Соревновательный контент',
  feature_3_desc     TEXT NOT NULL DEFAULT 'Анонсы мероприятий, турнирные сетки и результаты матчей.',
  feature_4_title    TEXT NOT NULL DEFAULT 'Поиск команды',
  feature_4_desc     TEXT NOT NULL DEFAULT 'Раздел для поиска напарников и формирования составов.',

  bottom_title       TEXT NOT NULL DEFAULT 'Присоединяйся',
  bottom_subtitle    TEXT NOT NULL DEFAULT 'Получай актуальную информацию первым',
  bottom_cta_text    TEXT NOT NULL DEFAULT 'Открыть ресурс',
  bottom_cta_url     TEXT NOT NULL DEFAULT 'https://t.me/global_news_so2',

  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.hrc_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

COMMIT;
