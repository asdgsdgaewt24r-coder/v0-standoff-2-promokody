-- ============================================================
-- Migration 018: Promo codes landing
-- ============================================================
-- Creates two tables for the /promocodes landing:
--   * promo_categories  — groups (Marketplaces, Food Delivery, Taxi, etc.)
--   * promo_codes        — individual codes within a category
--
-- Design notes:
--   * category_id is a soft FK (ON DELETE SET NULL) so deleting a
--     category doesn't cascade-wipe codes; admin can re-assign.
--   * `code` stores the string the user copies. NULL means "no
--     code, just a discount via partner link" (common for CPA).
--   * partner_url is optional — some codes are just shown without
--     a click-through.
--   * Grants are applied using the same auto-detection pattern as
--     migration 017 (finds the app role by probing site_settings).
-- ============================================================

CREATE TABLE IF NOT EXISTS promo_categories (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  icon        TEXT,               -- emoji or short string
  sort_order  INT  NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promo_categories_active_sort
  ON promo_categories (is_active, sort_order);

CREATE TABLE IF NOT EXISTS promo_codes (
  id              SERIAL PRIMARY KEY,
  category_id     INT REFERENCES promo_categories(id) ON DELETE SET NULL,
  service_name    TEXT NOT NULL,           -- "Ozon", "Яндекс Еда"
  service_description TEXT,                -- short tagline
  code            TEXT,                    -- "WELCOME500" or NULL
  discount        TEXT,                    -- human-readable: "−500 ₽", "до 30%", "2 месяца бесплатно"
  partner_url     TEXT,                    -- outbound link (may be affiliate)
  expires_at      DATE,                    -- optional expiration
  sort_order      INT NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promo_codes_category_active_sort
  ON promo_codes (category_id, is_active, sort_order);

-- ------------------------------------------------------------
-- Seed data (only inserted if tables are empty, so re-running
-- this migration never duplicates or overrides admin edits).
-- ------------------------------------------------------------
INSERT INTO promo_categories (name, slug, icon, sort_order)
SELECT * FROM (VALUES
  ('Маркетплейсы',        'marketplaces',  '🛒', 10),
  ('Доставка еды',        'food-delivery', '🍔', 20),
  ('Такси и каршеринг',   'taxi',          '🚕', 30),
  ('Подписки и стриминг', 'subscriptions', '🎬', 40),
  ('Одежда и красота',    'fashion',       '👗', 50)
) AS v(name, slug, icon, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM promo_categories);

INSERT INTO promo_codes (category_id, service_name, service_description, code, discount, partner_url, sort_order)
SELECT c.id, v.service_name, v.service_description, v.code, v.discount, v.partner_url, v.sort_order
FROM (VALUES
  ('marketplaces',  'Ozon',            'Крупнейший маркетплейс России',          'WELCOME300',   '−300 ₽ от 1500 ₽',      'https://ozon.ru',          10),
  ('marketplaces',  'Wildberries',     'Одежда, электроника, дом',                'НОВИЧОК500',   '−500 ₽ на первый заказ', 'https://wildberries.ru',   20),
  ('marketplaces',  'Яндекс Маркет',   'Товары с быстрой доставкой',              'MARKET10',     '10% на первый заказ',    'https://market.yandex.ru', 30),
  ('marketplaces',  'Мегамаркет',      'Сбер Мегамаркет с бонусами СберСпасибо',  'MEGA700',      '−700 ₽ от 3000 ₽',      'https://megamarket.ru',    40),

  ('food-delivery', 'Яндекс Еда',      'Рестораны с доставкой',                    'EDA30',        '30% на первый заказ',   'https://eda.yandex',       10),
  ('food-delivery', 'Delivery Club',   'Быстрая доставка из ресторанов',           'DC400',        '−400 ₽ от 999 ₽',       'https://delivery-club.ru', 20),
  ('food-delivery', 'Самокат',         'Экспресс-доставка продуктов',              'SAMOKAT500',   '−500 ₽ на первый заказ','https://samokat.ru',       30),
  ('food-delivery', 'Купер',           'Продукты из любимых магазинов',            'KUPER250',     '−250 ₽ от 1500 ₽',      'https://kuper.ru',         40),

  ('taxi',          'Яндекс Такси',    'Надёжные поездки по всей стране',          'TAXI200',      '−200 ₽ на 3 поездки',   'https://taxi.yandex.ru',   10),
  ('taxi',          'Ситимобил',       'Такси и доставка',                         'CITY150',      '−150 ₽ на поездку',     'https://city-mobil.ru',    20),
  ('taxi',          'Делимобиль',      'Каршеринг в крупных городах',              'DELI500',      '500 минут бесплатно',   'https://delimobil.ru',     30),
  ('taxi',          'Яндекс Драйв',    'Каршеринг от Яндекса',                     'DRIVE300',     '−300 ₽ на первую аренду','https://drive.yandex',    40),

  ('subscriptions', 'Яндекс Плюс',     'Музыка, кино, сервисы в одной подписке',   'PLUS60',       '60 дней бесплатно',     'https://plus.yandex.ru',   10),
  ('subscriptions', 'Кинопоиск',       'Фильмы и сериалы онлайн',                  'KINO45',       '45 дней подписки',      'https://kinopoisk.ru',     20),
  ('subscriptions','VK Музыка',       'Миллионы треков без рекламы',              'VKMUSIC90',    '90 дней бесплатно',     'https://music.vk.com',     30),
  ('subscriptions', 'МТС Premium',     'Развлечения и сервисы МТС',                'MTS30',        '30 дней бесплатно',     'https://premium.mts.ru',   40),
  ('subscriptions', 'Okko',            'Фильмы, сериалы, спорт',                   'OKKO14',       '14 дней подписки',      'https://okko.tv',          50),

  ('fashion',       'Lamoda',          'Модная одежда и обувь',                    'LAMODA20',     '20% на первый заказ',   'https://lamoda.ru',        10),
  ('fashion',       'Золотое Яблоко',  'Парфюмерия и косметика',                   'ZYA15',        '15% на декоративную косметику','https://goldapple.ru',20),
  ('fashion',       'Лэтуаль',         'Косметика и парфюмерия',                   'LETU10',       '10% на первый заказ',   'https://letu.ru',          30),
  ('fashion',       'SPORTMASTER',     'Спортивные товары',                        'SPORT500',     '−500 ₽ от 3000 ₽',      'https://sportmaster.ru',   40)
) AS v(slug, service_name, service_description, code, discount, partner_url, sort_order)
JOIN promo_categories c ON c.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM promo_codes);

-- ------------------------------------------------------------
-- Grants — auto-detect the application role from site_settings
-- ownership and grant it matching permissions on new tables
-- (same pattern as migration 017).
-- ------------------------------------------------------------
DO $$
DECLARE
  app_role TEXT;
BEGIN
  SELECT grantee INTO app_role
  FROM information_schema.table_privileges
  WHERE table_schema = 'public'
    AND table_name = 'site_settings'
    AND privilege_type = 'INSERT'
    AND grantee NOT IN ('postgres', 'PUBLIC')
  LIMIT 1;

  IF app_role IS NULL THEN
    RAISE EXCEPTION
      'Could not auto-detect application role. Inspect privileges with: SELECT grantee FROM information_schema.table_privileges WHERE table_name = ''site_settings'';';
  END IF;

  RAISE NOTICE 'Applying grants to detected application role: %', app_role;

  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE promo_categories TO %I', app_role);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE promo_codes TO %I', app_role);
  EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE promo_categories_id_seq TO %I', app_role);
  EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE promo_codes_id_seq TO %I', app_role);
END $$;
