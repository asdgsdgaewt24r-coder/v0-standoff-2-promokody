-- ============================================================================
-- 300_brawl_tables.sql
-- Таблицы для страницы /brawl (Brawl Pass Plus):
--   brawl_tasks, brawl_completion_screen, brawl_reviews
-- Идемпотентен — можно запускать повторно без риска сломать данные.
-- ============================================================================

BEGIN;

-- Задания /brawl (аналог sub_tasks)
CREATE TABLE IF NOT EXISTS public.brawl_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT,
  image_url       TEXT,
  image_position  TEXT NOT NULL DEFAULT 'center',
  image_scale     INTEGER NOT NULL DEFAULT 100,
  image_fit       TEXT NOT NULL DEFAULT 'cover',
  button_text     TEXT NOT NULL DEFAULT 'Перейти',
  button_url      TEXT NOT NULL DEFAULT '#',
  button_color    TEXT NOT NULL DEFAULT '#FFD700',
  badge_text      TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  timer_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
  timer_seconds   INTEGER NOT NULL DEFAULT 15,
  is_push_task    BOOLEAN NOT NULL DEFAULT FALSE,
  is_verify_task  BOOLEAN NOT NULL DEFAULT FALSE,
  position        INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_brawl_tasks_position
  ON public.brawl_tasks(position);
CREATE INDEX IF NOT EXISTS idx_brawl_tasks_active_position
  ON public.brawl_tasks(is_active, position) WHERE is_active = true;

-- Финальный экран /brawl (аналог sub_completion_screen)
CREATE TABLE IF NOT EXISTS public.brawl_completion_screen (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL DEFAULT 'Brawl Pass Plus получен!',
  subtitle      TEXT NOT NULL DEFAULT 'Все задания выполнены. Твой Brawl Pass Plus уже активируется!',
  button_text   TEXT NOT NULL DEFAULT 'Получить Brawl Pass Plus',
  button_url    TEXT NOT NULL DEFAULT '#',
  button_color  TEXT NOT NULL DEFAULT '#FFD700',
  footer_text   TEXT NOT NULL DEFAULT 'Предложение действительно 24 часа',
  image_url     TEXT
);

INSERT INTO public.brawl_completion_screen (title)
SELECT 'Brawl Pass Plus получен!'
WHERE NOT EXISTS (SELECT 1 FROM public.brawl_completion_screen);

-- Отзывы /brawl (аналог reviews)
CREATE TABLE IF NOT EXISTS public.brawl_reviews (
  id          SERIAL PRIMARY KEY,
  username    TEXT NOT NULL,
  avatar      TEXT NOT NULL DEFAULT 'A',
  text        TEXT NOT NULL,
  rating      INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_brawl_reviews_created_at
  ON public.brawl_reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_brawl_reviews_visible
  ON public.brawl_reviews(is_visible, created_at DESC) WHERE is_visible = TRUE;

INSERT INTO public.brawl_reviews (username, avatar, text, rating)
SELECT * FROM (VALUES
  ('Artem_BS',    'A', 'Получил Brawl Pass за 5 минут, всё честно! Скин улётный', 5),
  ('KseniaBrawl', 'K', 'Задания простые, прошла за 3 минуты. Рекомендую всем!',   5),
  ('ProGamer777', 'P', 'Уже 3-й раз беру отсюда Brawl Pass. Работает стабильно',  5),
  ('MegaStar_42', 'M', 'Сначала не верила, но всё пришло. Теперь советую друзьям', 4)
) AS v(username, avatar, text, rating)
WHERE NOT EXISTS (SELECT 1 FROM public.brawl_reviews);

COMMIT;
