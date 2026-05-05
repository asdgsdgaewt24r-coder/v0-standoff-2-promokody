-- ============================================================================
-- INSTALL.sql — полная установка базы данных с нуля
-- ============================================================================
--
-- Запускай ОДНОЙ командой на чистом PostgreSQL:
--   psql "postgresql://USER:PASS@HOST:PORT/DBNAME" -f scripts/INSTALL.sql
--
-- Файл идемпотентен — можно запускать повторно без риска сломать данные.
-- Таблицы создаются через CREATE IF NOT EXISTS, колонки через ADD COLUMN IF NOT EXISTS.
--
-- После установки создай администратора:
--   POST /api/admin/setup  { "username": "admin", "password": "yourpass" }
--
-- Порядок разделов:
--   1. Настройки сайта (site_settings, hrc_settings)
--   2. Админка (admin_users, admin_sessions, admin_login_attempts)
--   3. Аналитика (analytics)
--   4. Логи посетителей (visitor_logs + расширения)
--   5. Push-уведомления (push_subscriptions, push_notifications)
--   6. Отзывы (reviews)
--   7. Задания /sub (sub_tasks, sub_completion_screen)
--   8. Короткие ссылки (short_links)
--   9. Промокоды (promo_categories, promo_codes)
--  10. Заблокированные площадки (blocked_placements)
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. НАСТРОЙКИ САЙТА
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.site_settings (
  id                        BIGINT PRIMARY KEY DEFAULT 1,
  redirect_url              TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  active_landing            TEXT NOT NULL DEFAULT 'hrc'
                            CHECK (active_landing IN ('knife', 'knife2', 'hrc', 'vault')),
  push_prompt_on_cta        BOOLEAN NOT NULL DEFAULT FALSE,
  protection_master_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  reg_redirect_url          TEXT NOT NULL DEFAULT '',
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Добавляем колонки если их нет (для существующих БД)
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS push_prompt_on_cta        BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS protection_master_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS reg_redirect_url          TEXT NOT NULL DEFAULT '';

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

-- ============================================================================
-- 2. АДМИНКА
-- ============================================================================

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

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token
  ON public.admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at
  ON public.admin_sessions(expires_at);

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

-- ============================================================================
-- 3. АНАЛИТИКА
-- ============================================================================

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

CREATE INDEX IF NOT EXISTS idx_analytics_created_at    ON public.analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type    ON public.analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id    ON public.analytics(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_landing_type  ON public.analytics(landing_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id    ON public.analytics(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_created ON public.analytics(event_type, created_at DESC);

-- ============================================================================
-- 4. ЛОГИ ПОСЕТИТЕЛЕЙ
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id           TEXT,
  session_id           TEXT,

  -- Сеть
  ip                   TEXT NOT NULL,
  ip_chain             TEXT,
  country              TEXT,
  region               TEXT,
  city                 TEXT,
  isp                  TEXT,
  asn                  TEXT,
  is_datacenter        BOOLEAN,

  -- Устройство / UA
  user_agent           TEXT,
  device_type          TEXT,
  browser              TEXT,
  browser_version      TEXT,
  os                   TEXT,
  os_version           TEXT,
  screen_width         INT,
  screen_height        INT,
  viewport_width       INT,
  viewport_height      INT,
  pixel_ratio          NUMERIC(4,2),
  timezone             TEXT,
  language             TEXT,
  touch_support        BOOLEAN,
  hardware_concurrency INT,

  -- Источник трафика
  page_url             TEXT,
  referrer             TEXT,
  utm_source           TEXT,
  utm_medium           TEXT,
  utm_campaign         TEXT,
  utm_content          TEXT,
  utm_term             TEXT,
  yclid                TEXT,
  gclid                TEXT,
  landing_type         TEXT,

  -- Поведение
  clicked              BOOLEAN NOT NULL DEFAULT FALSE,
  first_click_ms       INT,
  time_on_page_ms      INT,
  mouse_moves          INT NOT NULL DEFAULT 0,
  scroll_depth         INT,

  -- Классификация
  labels               TEXT[] NOT NULL DEFAULT '{}',
  risk_score           INT NOT NULL DEFAULT 0,

  -- Флаги
  is_blocked           BOOLEAN NOT NULL DEFAULT FALSE,
  notes                TEXT,

  -- Первоисточник (first-touch attribution)
  original_referrer    TEXT,
  original_page_url    TEXT,
  original_utm_source  TEXT,
  original_utm_medium  TEXT,
  original_utm_campaign TEXT,
  original_utm_content TEXT,
  original_utm_term    TEXT,
  original_yclid       TEXT,
  original_gclid       TEXT,
  referrer_host        TEXT,
  traffic_source       TEXT,

  -- Яндекс.Директ макросы
  ad_placement         TEXT,
  ad_source_type       TEXT,
  ad_position_type     TEXT,
  ad_device_type       TEXT,
  ad_region_name       TEXT,
  ad_campaign_name     TEXT,
  ad_ad_id             TEXT,
  ad_keyword           TEXT,

  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
CREATE INDEX IF NOT EXISTS idx_visitor_logs_ip_time
  ON public.visitor_logs (ip, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_traffic_source
  ON public.visitor_logs (traffic_source);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_referrer_host
  ON public.visitor_logs (referrer_host);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_ad_placement
  ON public.visitor_logs (ad_placement)
  WHERE ad_placement IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_visitor_logs_ad_source_type
  ON public.visitor_logs (ad_source_type)
  WHERE ad_source_type IS NOT NULL;

CREATE OR REPLACE VIEW public.visitor_logs_ip_summary AS
SELECT
  v.ip,
  COUNT(*)                          AS visits,
  COUNT(*) FILTER (WHERE v.clicked) AS clicks,
  MAX(v.risk_score)                 AS max_risk,
  MIN(v.created_at)                 AS first_seen,
  MAX(v.created_at)                 AS last_seen,
  ARRAY(
    SELECT DISTINCT label
    FROM public.visitor_logs v2, unnest(v2.labels) AS label
    WHERE v2.ip = v.ip
  )                                 AS all_labels
FROM public.visitor_logs v
GROUP BY v.ip;

-- ============================================================================
-- 5. PUSH-УВЕДОМЛЕНИЯ
-- ============================================================================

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

-- ============================================================================
-- 6. ОТЗЫВЫ
-- ============================================================================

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

INSERT INTO public.reviews (username, avatar, text, rating)
SELECT * FROM (VALUES
  ('Артём К.', 'А', 'Получил нож за пару минут! Реально работает, спасибо!', 5),
  ('Денис М.', 'Д', 'Не верил что даст нож, но всё пришло. Красавчики',       5),
  ('Влад Р.',  'В', 'Норм сайт, выполнил 2 задания и получил промокод',        5),
  ('Кирилл С.','К', 'Butterfly Gambit теперь у меня! Топ!',                    5),
  ('Максим Т.','М', 'Быстро и без обмана. Уже хвастаюсь перед друзьями',        5)
) AS v(username, avatar, text, rating)
WHERE NOT EXISTS (SELECT 1 FROM public.reviews);

-- ============================================================================
-- 7. ЗАДАНИЯ /sub
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.sub_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT,
  image_url       TEXT,
  image_position  TEXT NOT NULL DEFAULT 'center',
  image_scale     INTEGER NOT NULL DEFAULT 100,
  image_fit       TEXT NOT NULL DEFAULT 'cover',
  button_text     TEXT NOT NULL DEFAULT '��ерейти',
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

-- ============================================================================
-- 7b. BRAWL PASS PLUS (/brawl)
-- ============================================================================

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

-- ============================================================================
-- 8. КОРОТКИЕ ССЫЛКИ
-- ============================================================================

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

-- ============================================================================
-- 9. ПРОМОКОДЫ
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.promo_categories (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  icon        TEXT,
  sort_order  INT  NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promo_categories_active_sort
  ON public.promo_categories (is_active, sort_order);

CREATE TABLE IF NOT EXISTS public.promo_codes (
  id                  SERIAL PRIMARY KEY,
  category_id         INT REFERENCES public.promo_categories(id) ON DELETE SET NULL,
  service_name        TEXT NOT NULL,
  service_description TEXT,
  code                TEXT,
  discount            TEXT,
  partner_url         TEXT,
  expires_at          DATE,
  sort_order          INT NOT NULL DEFAULT 0,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promo_codes_category_active_sort
  ON public.promo_codes (category_id, is_active, sort_order);

INSERT INTO public.promo_categories (name, slug, icon, sort_order)
SELECT * FROM (VALUES
  ('Маркетплейсы',        'marketplaces',  '🛒', 10),
  ('Доставка еды',        'food-delivery', '🍔', 20),
  ('Такси и каршеринг',   'taxi',          '🚕', 30),
  ('Подписки и стриминг', 'subscriptions', '🎬', 40),
  ('Одежда и красота',    'fashion',       '👗', 50)
) AS v(name, slug, icon, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.promo_categories);

INSERT INTO public.promo_codes
  (category_id, service_name, service_description, code, discount, partner_url, sort_order)
SELECT c.id, v.service_name, v.service_description, v.code, v.discount, v.partner_url, v.sort_order
FROM (VALUES
  ('marketplaces',  'Ozon',           'Крупнейший маркетплейс России',         'WELCOME300',  '−300 ₽ от 1500 ₽',       'https://ozon.ru',           10),
  ('marketplaces',  'Wildberries',    'Одежда, электроника, дом',               'НОВИЧОК500',  '−500 ₽ на первый заказ',  'https://wildberries.ru',    20),
  ('marketplaces',  'Яндекс Маркет',  'Товары с быстрой доставкой',             'MARKET10',    '10% на первый заказ',     'https://market.yandex.ru',  30),
  ('marketplaces',  'Мегамаркет',     'Сбер Мегамаркет с бонусами СберСпасибо', 'MEGA700',     '−700 ₽ от 3000 ₽',       'https://megamarket.ru',     40),
  ('food-delivery', 'Яндекс Еда',     'Рестораны с доставкой',                  'EDA30',       '30% на первый заказ',     'https://eda.yandex',        10),
  ('food-delivery', 'Delivery Club',  'Быстрая доставка из ресторанов',          'DC400',       '−400 ₽ от 999 ₽',        'https://delivery-club.ru',  20),
  ('food-delivery', 'Самокат',        'Экспресс-доставка продуктов',             'SAMOKAT500',  '−500 ₽ на первый заказ', 'https://samokat.ru',        30),
  ('food-delivery', 'Купер',          'Продукты из любимых магазинов',           'KUPER250',    '−250 ₽ от 1500 ₽',       'https://kuper.ru',          40),
  ('taxi',          'Яндекс Такси',   'Надёжные поездки по всей стране',         'TAXI200',     '−200 ₽ на 3 поездки',    'https://taxi.yandex.ru',    10),
  ('taxi',          'Ситимобил',      'Такси и доставка',                        'CITY150',     '−150 ₽ на поездку',      'https://city-mobil.ru',     20),
  ('taxi',          'Делимобиль',     'Каршеринг в крупных городах',             'DELI500',     '500 минут бесплатно',    'https://delimobil.ru',      30),
  ('taxi',          'Яндекс Драйв',   'Каршеринг от Яндекса',                   'DRIVE300',    '−300 ₽ на первую аренду', 'https://drive.yandex',     40),
  ('subscriptions', 'Яндекс Плюс',   'Музыка, кино, сервисы в одной подписке',  'PLUS60',      '60 дней бесплатно',      'https://plus.yandex.ru',    10),
  ('subscriptions', 'Кинопоиск',     'Фильмы и сериалы онлайн',                 'KINO45',      '45 дней подписки',       'https://kinopoisk.ru',      20),
  ('subscriptions', 'VK Музыка',     'Миллионы треков без рекламы',             'VKMUSIC90',   '90 дней бесплатно',      'https://music.vk.com',      30),
  ('subscriptions', 'МТС Premium',   'Развлечения и сервисы МТС',               'MTS30',       '30 дней бесплатно',      'https://premium.mts.ru',    40),
  ('subscriptions', 'Okko',          'Фильмы, сериалы, спорт',                  'OKKO14',      '14 дней подписки',       'https://okko.tv',           50),
  ('fashion',       'Lamoda',        'Модная одежда и обувь',                   'LAMODA20',    '20% на первый заказ',    'https://lamoda.ru',         10),
  ('fashion',       'Золотое Яблоко','Парфюмерия и косм��тика',                  'ZYA15',       '15% на декоративную косметику','https://goldapple.ru', 20),
  ('fashion',       'Лэтуаль',       'Косметика и парфюмерия',                  'LETU10',      '10% на первый заказ',    'https://letu.ru',           30),
  ('fashion',       'SPORTMASTER',   'Спортивные товары',                       'SPORT500',    '−500 ₽ от 3000 ₽',       'https://sportmaster.ru',    40)
) AS v(slug, service_name, service_description, code, discount, partner_url, sort_order)
JOIN public.promo_categories c ON c.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM public.promo_codes);

-- ============================================================================
-- 10. ЗАБЛОКИРОВАННЫЕ ПЛОЩАДКИ
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.blocked_placements (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  placement    TEXT NOT NULL UNIQUE,
  reason       TEXT,
  stats_json   JSONB,
  source       TEXT NOT NULL DEFAULT 'manual',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blocked_placements_created_at
  ON public.blocked_placements(created_at DESC);

COMMIT;

ANALYZE;

-- ============================================================================
-- ГОТОВО. Следующий шаг:
--   POST https://твой-домен.ru/api/admin/setup
--   Body: { "username": "admin", "password": "сильный_пароль" }
-- ============================================================================
