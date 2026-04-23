-- ============================================================================
-- ПОЛНАЯ СХЕМА БД (чистая установка с нуля)
-- ============================================================================
--
-- Этот файл создаёт ВСЮ необходимую структуру БД одной командой.
-- Заменяет старые миграции 001-025 и все их правки — их запускать не нужно.
-- Идемпотентен: можно прогнать повторно, ничего не сломается.
--
-- Как использовать:
--   psql "$DATABASE_URL" -f scripts/000_full_schema.sql
--
-- После этого создай администратора через /api/admin/setup (см. README).
--
-- ВНИМАНИЕ: имена колонок ниже должны точно совпадать с теми, что реально
-- использует приложение в запросах INSERT/UPDATE/SELECT в app/api/**/route.ts.
-- Любое расхождение = runtime ошибка при первом же запросе.
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Настройки сайта (одна строка)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id                  BIGINT PRIMARY KEY DEFAULT 1,
  redirect_url        TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  active_landing      TEXT NOT NULL DEFAULT 'hrc'
                      CHECK (active_landing IN ('knife', 'knife2', 'hrc')),
  push_prompt_on_cta  BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. Настройки HRC лендинга (одна строка)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 3. Админка: пользователи / сессии / попытки входа
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  token       TEXT NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token       ON public.admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at  ON public.admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT NOT NULL,
  success       BOOLEAN NOT NULL,
  ip_address    TEXT,
  attempted_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip
  ON public.admin_login_attempts(ip_address, attempted_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_attempted
  ON public.admin_login_attempts(attempted_at DESC);

-- ---------------------------------------------------------------------------
-- 4. Аналитика
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.analytics (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id    TEXT NOT NULL,
  event_type    TEXT NOT NULL CHECK (event_type IN ('visit', 'click')),
  utm_source    TEXT,
  utm_medium    TEXT,
  utm_campaign  TEXT,
  utm_content   TEXT,
  device_type   TEXT,
  browser       TEXT,
  os            TEXT,
  country       TEXT,
  city          TEXT,
  referrer      TEXT,
  page_url      TEXT,
  session_id    TEXT,
  landing_type  TEXT,
  ip_address    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at     ON public.analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type     ON public.analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id     ON public.analytics(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_landing_type   ON public.analytics(landing_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id     ON public.analytics(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_created  ON public.analytics(event_type, created_at DESC);

-- ---------------------------------------------------------------------------
-- 5. Push-уведомления
-- ---------------------------------------------------------------------------
-- push_subscriptions — одна строка на каждый браузер, подписавшийся на push.
-- Ключ для upsert — endpoint (уникальный URL push-службы браузера). Поэтому
-- повторная подписка того же браузера не создаёт дубликат.
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint    TEXT NOT NULL UNIQUE,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_endpoint
  ON public.push_subscriptions(endpoint);

-- push_notifications — история разосланных пушей. Список колонок ТОЧНО
-- соответствует INSERT в app/api/push/send/route.ts и SELECT в
-- app/api/push/history/route.ts. При переименовании любой колонки нужно
-- править оба файла, иначе отправка / история упадут в рантайме.
CREATE TABLE IF NOT EXISTS public.push_notifications (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT NOT NULL,
  body             TEXT NOT NULL,
  image_url        TEXT,
  action_url       TEXT,
  btn1_label       TEXT,
  btn2_label       TEXT,
  recipient_count  INTEGER NOT NULL DEFAULT 0,
  status           TEXT NOT NULL DEFAULT 'sent'
                   CHECK (status IN ('sent', 'failed')),
  sent_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_push_notifications_sent_at
  ON public.push_notifications(sent_at DESC);

-- ---------------------------------------------------------------------------
-- 6. Отзывы
-- ---------------------------------------------------------------------------
-- Имена колонок (username / rating) зеркалят ключи из админ-UI
-- (components/admin/reviews-editor.tsx) и из POST /api/reviews.
-- Исторические имена "name / stars" были в старой схеме, но к ним никогда
-- не обращался ни один запрос, поэтому и рантайм эта таблица пережить
-- не могла. Здесь — правильные имена.
CREATE TABLE IF NOT EXISTS public.reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username    TEXT NOT NULL,
  avatar      TEXT NOT NULL DEFAULT 'A',
  text        TEXT NOT NULL,
  rating      INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at
  ON public.reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_visible
  ON public.reviews(is_visible, created_at DESC) WHERE is_visible = TRUE;

-- Посев демо-отзывов (только если таблица пустая)
INSERT INTO public.reviews (username, avatar, text, rating)
SELECT * FROM (VALUES
  ('Артём К.', 'А', 'Получил нож за пару минут! Реально работает, спасибо!', 5),
  ('Денис М.', 'Д', 'Не верил что даст нож, но всё пришло. Красавчики',       5),
  ('Влад Р.',  'В', 'Норм сайт, выполнил 2 задания и получил промокод',        5),
  ('Кирилл С.','К', 'Butterfly Gambit теперь у меня! Топ!',                    5),
  ('Максим Т.','М', 'Быстро и без обмана. Уже хвастаюсь перед друзьями',        5)
) AS v(username, avatar, text, rating)
WHERE NOT EXISTS (SELECT 1 FROM public.reviews);

-- ---------------------------------------------------------------------------
-- 7. Задания на странице /sub
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sub_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT,
  image_url       TEXT,
  image_position  TEXT NOT NULL DEFAULT 'center',
  image_scale     INTEGER NOT NULL DEFAULT 100,
  image_fit       TEXT NOT NULL DEFAULT 'cover',
  button_text     TEXT NOT NULL DEFAULT 'Перейти',
  button_url      TEXT NOT NULL DEFAULT '#',
  button_color    TEXT NOT NULL DEFAULT '#ff6b35',
  badge_text      TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  timer_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
  timer_seconds   INTEGER NOT NULL DEFAULT 15,
  is_push_task    BOOLEAN NOT NULL DEFAULT FALSE,
  is_verify_task  BOOLEAN NOT NULL DEFAULT FALSE,
  position        INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sub_tasks_position
  ON public.sub_tasks(position);
CREATE INDEX IF NOT EXISTS idx_sub_tasks_active_position
  ON public.sub_tasks(is_active, position) WHERE is_active = true;

-- ---------------------------------------------------------------------------
-- 8. Финальный экран после выполнения заданий (одна строка)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sub_completion_screen (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL DEFAULT 'Поздравляем!',
  subtitle      TEXT NOT NULL DEFAULT 'Вы успешно выполнили все задания',
  button_text   TEXT NOT NULL DEFAULT 'Получить награду',
  button_url    TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  button_color  TEXT NOT NULL DEFAULT '#ff6b35',
  footer_text   TEXT NOT NULL DEFAULT 'Нажмите кнопку чтобы перейти в Telegram-канал',
  image_url     TEXT
);

INSERT INTO public.sub_completion_screen (title)
SELECT 'Поздравляем!'
WHERE NOT EXISTS (SELECT 1 FROM public.sub_completion_screen);

-- ---------------------------------------------------------------------------
-- 9. Короткие ссылки
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.short_links (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT NOT NULL UNIQUE,
  target_url  TEXT NOT NULL,
  label       TEXT,
  clicks      BIGINT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_short_links_code
  ON public.short_links(code);

COMMIT;

ANALYZE;
