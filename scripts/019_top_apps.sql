-- 019_top_apps.sql
-- Top-10 mobile apps landing (/gamelend1 and optional main landing).
-- ЯД-compliant: neutral editorial content, no fake giveaways/promises.
-- Admin manages entries through /admin → Топ приложений tab.

CREATE TABLE IF NOT EXISTS top_apps (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  category     TEXT NOT NULL DEFAULT 'Приложение',
  description  TEXT NOT NULL DEFAULT '',
  rating       NUMERIC(2,1) DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
  downloads    TEXT DEFAULT '',        -- freeform: "10M+", "500K+", etc.
  icon_url     TEXT DEFAULT '',        -- optional app icon URL
  store_url    TEXT DEFAULT '',        -- official store page (App Store / Google Play)
  platforms    TEXT DEFAULT 'iOS, Android',
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS top_apps_active_sort_idx
  ON top_apps (is_active, sort_order, id);

-- Grant privileges to app role. Uses same pattern as 018_promo_codes.sql —
-- pick whichever role owns the other app tables (tries common names).
DO $$
DECLARE
  app_role TEXT;
BEGIN
  SELECT r.rolname INTO app_role
  FROM pg_roles r
  WHERE r.rolname IN ('app_user', 'app', 'standoff_user', 'standoff', 'myapp_user')
  LIMIT 1;

  IF app_role IS NOT NULL THEN
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON top_apps TO %I', app_role);
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE top_apps_id_seq TO %I', app_role);
  END IF;
END $$;

-- Seed: neutral list of well-known legitimate apps. Admin can edit/replace.
-- All names are public and used descriptively (top lists, reviews) — no
-- trademark violations, no fake claims, no "download free" scam language.
INSERT INTO top_apps (name, category, description, rating, downloads, platforms, store_url, sort_order)
VALUES
  ('Telegram',        'Мессенджеры',   'Быстрый мессенджер с облачным хранилищем и каналами.',              4.8, '1B+',   'iOS, Android', 'https://telegram.org/',                1),
  ('Яндекс Карты',    'Навигация',     'Карты, маршруты и пробки для городов России.',                      4.7, '100M+', 'iOS, Android', 'https://yandex.ru/maps/',              2),
  ('VK',              'Социальные',    'Социальная сеть с лентой, клипами и музыкой.',                      4.6, '500M+', 'iOS, Android', 'https://vk.com/',                      3),
  ('Сбербанк Онлайн', 'Финансы',       'Банковское приложение: переводы, платежи, подписки.',               4.7, '200M+', 'iOS, Android', 'https://www.sberbank.ru/ru/mobilebanking', 4),
  ('Wildberries',     'Покупки',       'Крупнейший маркетплейс с доставкой по России и СНГ.',               4.5, '200M+', 'iOS, Android', 'https://www.wildberries.ru/',          5),
  ('Яндекс Музыка',   'Музыка',        'Стриминг музыки и подкастов с персональными рекомендациями.',       4.8, '50M+',  'iOS, Android', 'https://music.yandex.ru/',             6),
  ('Ozon',            'Покупки',       'Маркетплейс: миллионы товаров и быстрая доставка.',                 4.6, '100M+', 'iOS, Android', 'https://www.ozon.ru/',                 7),
  ('Кинопоиск',       'Фильмы',        'Онлайн-кинотеатр с фильмами, сериалами и рейтингами.',              4.7, '50M+',  'iOS, Android', 'https://www.kinopoisk.ru/',            8),
  ('Яндекс Go',       'Транспорт',     'Такси, каршеринг, доставка и заказ еды в одном приложении.',        4.6, '100M+', 'iOS, Android', 'https://go.yandex/',                   9),
  ('Госуслуги',       'Госуслуги',     'Официальный сервис государственных услуг РФ.',                      4.5, '50M+',  'iOS, Android', 'https://www.gosuslugi.ru/',           10)
ON CONFLICT DO NOTHING;
