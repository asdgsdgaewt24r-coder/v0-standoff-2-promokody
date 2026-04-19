-- 020_top_apps_100.sql
--
-- Stand-alone migration for the /gamelend1 ("Топ-100 мобильных приложений 2026")
-- landing. Safe to run on a fresh DB (no 019 required) AND on a DB that
-- already has the older 10-row schema from 019.
--
-- What it does:
--  * Creates top_apps if missing, with the final schema (two store URLs).
--  * If an older version of the table exists (with legacy `store_url`),
--    migrates data into google_play_url and drops the legacy column.
--  * Inserts the curated 100-app catalogue only if the table is empty —
--    admin edits are preserved across re-runs.
--
-- Excludes services restricted/banned in the Russian Federation
-- (Instagram, Facebook, YouTube, X/Twitter, LinkedIn, WhatsApp,
-- and other Meta products).

BEGIN;

-- 1. Schema --------------------------------------------------------------
-- Create the table if this is a fresh install.
CREATE TABLE IF NOT EXISTS top_apps (
  id              SERIAL PRIMARY KEY,
  name            TEXT    NOT NULL,
  category        TEXT    NOT NULL DEFAULT 'Приложение',
  description     TEXT    NOT NULL DEFAULT '',
  rating          NUMERIC(3, 1) NOT NULL DEFAULT 4.5,
  downloads       TEXT    NOT NULL DEFAULT '',
  icon_url        TEXT    NOT NULL DEFAULT '',
  google_play_url TEXT    NOT NULL DEFAULT '',
  app_store_url   TEXT    NOT NULL DEFAULT '',
  platforms       TEXT    NOT NULL DEFAULT 'iOS, Android',
  sort_order      INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS top_apps_sort_idx
  ON top_apps (sort_order ASC) WHERE is_active = TRUE;

-- Allow the application role to use the table.
DO $grant$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'myapp_user') THEN
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE top_apps TO myapp_user';
    EXECUTE 'GRANT USAGE, SELECT ON SEQUENCE top_apps_id_seq TO myapp_user';
  END IF;
END
$grant$;

-- If an older version of the table already had the split columns as
-- nullable or missing — ensure the final shape.
ALTER TABLE top_apps
  ADD COLUMN IF NOT EXISTS google_play_url TEXT NOT NULL DEFAULT '';
ALTER TABLE top_apps
  ADD COLUMN IF NOT EXISTS app_store_url   TEXT NOT NULL DEFAULT '';

-- If the legacy `store_url` column is still around (installed via 019),
-- copy data into google_play_url and drop it. Wrapped in DO so it's a
-- no-op when the column is already gone.
DO $migrate_legacy$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'top_apps' AND column_name = 'store_url'
  ) THEN
    UPDATE top_apps
       SET google_play_url = store_url
     WHERE (google_play_url IS NULL OR google_play_url = '')
       AND store_url IS NOT NULL
       AND store_url <> '';
    ALTER TABLE top_apps DROP COLUMN store_url;
  END IF;
END
$migrate_legacy$;

-- 2. Seed ---------------------------------------------------------------
-- Only seed if table is empty — preserves any admin-authored rows on
-- subsequent re-runs of this migration.
DO $$
DECLARE
  app_count INT;
BEGIN
  SELECT COUNT(*) INTO app_count FROM top_apps;
  IF app_count > 0 THEN
    RAISE NOTICE 'top_apps already has % rows, skipping seed', app_count;
    RETURN;
  END IF;

  -- Helper: store search URLs resolve to real store listings and are
  -- safe even without exact package IDs. Admin can replace any row
  -- with a direct deep-link via the editor later.
  --
  -- Columns: name, category, description, rating, downloads, icon_url,
  -- google_play_url, app_store_url, platforms, sort_order.

  INSERT INTO top_apps
    (name, category, description, rating, downloads,
     icon_url, google_play_url, app_store_url, platforms, sort_order)
  VALUES
    -- Мессенджеры и связь
    ('Telegram', 'Мессенджеры', 'Быстрый и безопасный мессенджер с поддержкой каналов, ботов и облачного хранилища.', 4.7, '1B+', '', 'https://play.google.com/store/apps/details?id=org.telegram.messenger', 'https://apps.apple.com/ru/app/telegram-messenger/id686449807', 'iOS, Android', 1),
    ('VK Мессенджер', 'Мессенджеры', 'Отдельный мессенджер ВКонтакте для звонков и переписки без ленты.', 4.3, '50M+', '', 'https://play.google.com/store/apps/details?id=com.vk.im', 'https://apps.apple.com/ru/app/vk-%D0%BC%D0%B5%D1%81%D1%81%D0%B5%D0%BD%D0%B4%D0%B6%D0%B5%D1%80/id1590045247', 'iOS, Android', 2),
    ('MAX', 'Мессенджеры', 'Российский национальный мессенджер от VK с акцентом на безопасность.', 4.0, '10M+', '', 'https://play.google.com/store/search?q=max+messenger+vk&c=apps', 'https://apps.apple.com/ru/search?term=MAX+messenger', 'iOS, Android', 3),
    ('TamTam', 'Мессенджеры', 'Мессенджер с групповыми чатами, каналами и видеозвонками.', 4.2, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.ok.messages', 'https://apps.apple.com/ru/app/tamtam/id1161627491', 'iOS, Android', 4),
    ('ICQ New', 'Мессенджеры', 'Обновлённый ICQ с групповыми чатами и защищённой перепиской.', 4.0, '100M+', '', 'https://play.google.com/store/apps/details?id=com.icq.mobile.client', 'https://apps.apple.com/ru/app/icq-new/id188147909', 'iOS, Android', 5),

    -- ВКонтакте и соцсети (разрешённые)
    ('ВКонтакте', 'Социальные сети', 'Крупнейшая российская социальная сеть: лента, сообщества, видео, музыка.', 4.4, '500M+', '', 'https://play.google.com/store/apps/details?id=com.vkontakte.android', 'https://apps.apple.com/ru/app/%D0%B2%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D0%B5/id564177498', 'iOS, Android', 6),
    ('Одноклассники', 'Социальные сети', 'Социальная сеть для общения с друзьями и родственниками.', 4.3, '500M+', '', 'https://play.google.com/store/apps/details?id=ru.ok.android', 'https://apps.apple.com/ru/app/%D0%BE%D0%B4%D0%BD%D0%BE%D0%BA%D0%BB%D0%B0%D1%81%D1%81%D0%BD%D0%B8%D0%BA%D0%B8/id284300364', 'iOS, Android', 7),
    ('Дзен', 'Новости и контент', 'Лента персональных рекомендаций: статьи, видео, блоги.', 4.3, '100M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.zen', 'https://apps.apple.com/ru/app/%D0%B4%D0%B7%D0%B5%D0%BD-%D0%BB%D0%B5%D0%BD%D1%82%D0%B0-%D0%BD%D0%BE%D0%B2%D0%BE%D1%81%D1%82%D0%B5%D0%B9/id1072158117', 'iOS, Android', 8),
    ('Rutube', 'Видео', 'Российская видеоплатформа: фильмы, шоу, блогеры и прямые эфиры.', 3.8, '50M+', '', 'https://play.google.com/store/apps/details?id=com.rutube.app', 'https://apps.apple.com/ru/app/rutube-%D0%B2%D0%B8%D0%B4%D0%B5%D0%BE/id456950350', 'iOS, Android', 9),
    ('VK Видео', 'Видео', 'Видеосервис VK с клипами, фильмами и авторским контентом.', 4.1, '100M+', '', 'https://play.google.com/store/apps/details?id=com.vk.tv', 'https://apps.apple.com/ru/search?term=VK+%D0%92%D0%B8%D0%B4%D0%B5%D0%BE', 'iOS, Android', 10),

    -- Карты и навигация
    ('Яндекс Карты', 'Карты и навигация', 'Подробные карты России с пробками, маршрутами и панорамами.', 4.6, '500M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.yandexmaps', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BA%D0%B0%D1%80%D1%82%D1%8B/id313877526', 'iOS, Android', 11),
    ('2ГИС', 'Карты и навигация', 'Карты городов с офлайн-режимом и актуальным справочником организаций.', 4.7, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.dublgis.dgismobile', 'https://apps.apple.com/ru/app/2%D0%B3%D0%B8%D1%81-%D0%BD%D0%B0%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%BE%D1%80-%D0%BA%D0%B0%D1%80%D1%82%D1%8B/id481627348', 'iOS, Android', 12),
    ('Яндекс Навигатор', 'Карты и навигация', 'GPS-навигация с учётом пробок, радаров и голосовым управлением.', 4.5, '500M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.yandexnavi', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BD%D0%B0%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%BE%D1%80/id474500851', 'iOS, Android', 13),
    ('OsmAnd', 'Карты и навигация', 'Офлайн-карты на базе OpenStreetMap для путешествий и туризма.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=net.osmand', 'https://apps.apple.com/ru/app/osmand-maps-travel-navigate/id934850257', 'iOS, Android', 14),
    ('MAPS.ME', 'Карты и навигация', 'Быстрые офлайн-карты мира с поиском достопримечательностей.', 4.3, '100M+', '', 'https://play.google.com/store/apps/details?id=com.mapswithme.maps.pro', 'https://apps.apple.com/ru/app/maps-me-offline-maps-navi/id510623322', 'iOS, Android', 15),

    -- Маркетплейсы и покупки
    ('Wildberries', 'Маркетплейсы', 'Крупнейший российский маркетплейс: одежда, электроника, товары для дома.', 4.5, '100M+', '', 'https://play.google.com/store/apps/details?id=com.wildberries.ru', 'https://apps.apple.com/ru/app/wildberries/id834783793', 'iOS, Android', 16),
    ('Ozon', 'Маркетплейсы', 'Маркетплейс с доставкой в пункты выдачи и постаматы по всей России.', 4.6, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.ozon.app.android', 'https://apps.apple.com/ru/app/ozon-%D1%82%D0%BE%D0%B2%D0%B0%D1%80%D1%8B-%D0%B1%D0%B8%D0%BB%D0%B5%D1%82%D1%8B/id994018074', 'iOS, Android', 17),
    ('Яндекс Маркет', 'Маркетплейсы', 'Покупки с быстрой доставкой и кэшбэком Яндекс Плюса.', 4.5, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.market', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BC%D0%B0%D1%80%D0%BA%D0%B5%D1%82/id494386735', 'iOS, Android', 18),
    ('Мегамаркет', 'Маркетплейсы', 'Маркетплейс от Сбера с бонусами СберСпасибо.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.sbermegamarket.pro', 'https://apps.apple.com/ru/app/%D0%BC%D0%B5%D0%B3%D0%B0%D0%BC%D0%B0%D1%80%D0%BA%D0%B5%D1%82/id1430645995', 'iOS, Android', 19),
    ('AliExpress', 'Маркетплейсы', 'Международный маркетплейс с товарами из Китая и доставкой в Россию.', 4.4, '500M+', '', 'https://play.google.com/store/apps/details?id=com.alibaba.aliexpresshd', 'https://apps.apple.com/ru/app/aliexpress-shopping-app/id436672029', 'iOS, Android', 20),
    ('KazanExpress', 'Маркетплейсы', 'Маркетплейс быстрой доставки с товарами по низким ценам.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=com.kazanexpress.ke_app', 'https://apps.apple.com/ru/app/kazanexpress/id1463085873', 'iOS, Android', 21),
    ('Lamoda', 'Маркетплейсы', 'Модная одежда, обувь и аксессуары с примеркой перед оплатой.', 4.5, '50M+', '', 'https://play.google.com/store/apps/details?id=com.lamoda.lamoda', 'https://apps.apple.com/ru/app/lamoda-%D0%BE%D0%B4%D0%B5%D0%B6%D0%B4%D0%B0-%D0%BE%D0%B1%D1%83%D0%B2%D1%8C/id488818628', 'iOS, Android', 22),
    ('Золотое Яблоко', 'Маркетплейсы', 'Крупнейшая в России сеть магазинов косметики и парфюмерии.', 4.7, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.goldapple.native', 'https://apps.apple.com/ru/app/%D0%B7%D0%BE%D0%BB%D0%BE%D1%82%D0%BE%D0%B5-%D1%8F%D0%B1%D0%BB%D0%BE%D0%BA%D0%BE/id1503214853', 'iOS, Android', 23),
    ('Letoile', 'Маркетплейсы', 'Парфюмерия и косметика с программой лояльности.', 4.5, '5M+', '', 'https://play.google.com/store/apps/details?id=ru.letoile.app', 'https://apps.apple.com/ru/app/%D0%BB%D1%8D%D1%82%D1%83%D0%B0%D0%BB%D1%8C/id1017015415', 'iOS, Android', 24),
    ('СПОРТМАСТЕР', 'Маркетплейсы', 'Спортивные товары, одежда и оборудование для тренировок.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.sportmaster.app', 'https://apps.apple.com/ru/app/%D1%81%D0%BF%D0%BE%D1%80%D1%82%D0%BC%D0%B0%D1%81%D1%82%D0%B5%D1%80/id1036069796', 'iOS, Android', 25),

    -- Доставка еды и продуктов
    ('Яндекс Еда', 'Доставка еды', 'Доставка из ресторанов и кафе за 30 минут.', 4.5, '50M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.eda.client', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%B5%D0%B4%D0%B0/id1134116429', 'iOS, Android', 26),
    ('Delivery Club', 'Доставка еды', 'Доставка из тысяч ресторанов по России.', 4.3, '50M+', '', 'https://play.google.com/store/apps/details?id=com.foodfox.client', 'https://apps.apple.com/ru/app/delivery-club-%D0%B4%D0%BE%D1%81%D1%82%D0%B0%D0%B2%D0%BA%D0%B0-%D0%B5%D0%B4%D1%8B/id955508999', 'iOS, Android', 27),
    ('Самокат', 'Доставка продуктов', 'Доставка продуктов за 15 минут с собственных складов.', 4.8, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.samokat.client', 'https://apps.apple.com/ru/app/%D1%81%D0%B0%D0%BC%D0%BE%D0%BA%D0%B0%D1%82/id1543830392', 'iOS, Android', 28),
    ('Купер', 'Доставка продуктов', 'Доставка из гипермаркетов и супермаркетов (ранее СберМаркет).', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=com.sbermarket.app', 'https://apps.apple.com/ru/app/%D0%BA%D1%83%D0%BF%D0%B5%D1%80-%D0%B4%D0%BE%D1%81%D1%82%D0%B0%D0%B2%D0%BA%D0%B0/id1227004567', 'iOS, Android', 29),
    ('Яндекс Лавка', 'Доставка продуктов', 'Продукты и товары первой необходимости за 15 минут.', 4.7, '10M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.lavka', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BB%D0%B0%D0%B2%D0%BA%D0%B0/id1462298991', 'iOS, Android', 30),
    ('ВкусВилл', 'Доставка продуктов', 'Доставка фермерских и натуральных продуктов.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.vkusvill.app', 'https://apps.apple.com/ru/app/%D0%B2%D0%BA%D1%83%D1%81%D0%B2%D0%B8%D0%BB%D0%BB/id1040948594', 'iOS, Android', 31),
    ('Перекрёсток', 'Доставка продуктов', 'Доставка продуктов с программой лояльности X5.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.perekrestok.app', 'https://apps.apple.com/ru/app/%D0%BF%D0%B5%D1%80%D0%B5%D0%BA%D1%80%D1%91%D1%81%D1%82%D0%BE%D0%BA/id1117108135', 'iOS, Android', 32),
    ('Магнит', 'Доставка продуктов', 'Акции и доставка продуктов из магазинов сети Магнит.', 4.3, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.tander.magnit', 'https://apps.apple.com/ru/app/%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82-%D0%B0%D0%BA%D1%86%D0%B8%D0%B8-%D0%B8-%D0%BC%D0%B0%D0%B3%D0%B0%D0%B7%D0%B8%D0%BD%D1%8B/id1229330953', 'iOS, Android', 33),
    ('Пятёрочка', 'Доставка продуктов', 'Карта лояльности Х5 и доставка из ближайшей Пятёрочки.', 4.5, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.pyaterochka.app', 'https://apps.apple.com/ru/app/%D0%BF%D1%8F%D1%82%D1%91%D1%80%D0%BE%D1%87%D0%BA%D0%B0/id1080039504', 'iOS, Android', 34),
    ('Лента Онлайн', 'Доставка продуктов', 'Онлайн-гипермаркет Лента с доставкой на дом.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=com.icemobile.lenta', 'https://apps.apple.com/ru/app/%D0%BB%D0%B5%D0%BD%D1%82%D0%B0-%D0%BE%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD/id574734722', 'iOS, Android', 35),

    -- Такси и транспорт
    ('Яндекс Go', 'Такси и транспорт', 'Единое приложение для такси, доставки и каршеринга.', 4.6, '500M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.taxi', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-go/id441482297', 'iOS, Android', 36),
    ('Ситимобил', 'Такси и транспорт', 'Заказ такси по фиксированной цене в городах России.', 4.3, '50M+', '', 'https://play.google.com/store/apps/details?id=com.citymobil.client.android', 'https://apps.apple.com/ru/app/citymobil-taxi/id889196186', 'iOS, Android', 37),
    ('Максим', 'Такси и транспорт', 'Заказ такси и доставки с собственным каталогом.', 4.4, '100M+', '', 'https://play.google.com/store/apps/details?id=com.taxsee.taxsee', 'https://apps.apple.com/ru/app/maxim-order-a-taxi/id579985456', 'iOS, Android', 38),
    ('Делимобиль', 'Такси и транспорт', 'Крупнейший каршеринг России с поминутной арендой.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=com.delimobil.customer', 'https://apps.apple.com/ru/app/%D0%B4%D0%B5%D0%BB%D0%B8%D0%BC%D0%BE%D0%B1%D0%B8%D0%BB%D1%8C/id1018762363', 'iOS, Android', 39),
    ('Яндекс Драйв', 'Такси и транспорт', 'Каршеринг с оплатой по минутам или часам.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.drive', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%B4%D1%80%D0%B0%D0%B9%D0%B2/id1359820466', 'iOS, Android', 40),
    ('BelkaCar', 'Такси и транспорт', 'Московский каршеринг с удобным подбором авто.', 4.2, '5M+', '', 'https://play.google.com/store/apps/details?id=com.belkacar.app', 'https://apps.apple.com/ru/app/belkacar/id1126124147', 'iOS, Android', 41),
    ('Яндекс Самокаты', 'Такси и транспорт', 'Аренда электросамокатов в городах России.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.scooters', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D1%81%D0%B0%D0%BC%D0%BE%D0%BA%D0%B0%D1%82%D1%8B/id1550585115', 'iOS, Android', 42),
    ('Whoosh', 'Такси и транспорт', 'Кикшеринг с сетью самокатов по России и СНГ.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.whoosh.app', 'https://apps.apple.com/ru/app/whoosh-%D0%BA%D0%B8%D0%BA%D1%88%D0%B5%D1%80%D0%B8%D0%BD%D0%B3/id1480869356', 'iOS, Android', 43),

    -- Банки и финансы
    ('СберБанк Онлайн', 'Банки', 'Мобильный банк Сбера: переводы, платежи, инвестиции.', 4.8, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.sberbankmobile', 'https://apps.apple.com/ru/app/%D1%81%D0%B1%D0%B5%D1%80%D0%B1%D0%B0%D0%BD%D0%BA-%D0%BE%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD/id492224193', 'iOS, Android', 44),
    ('Т-Банк', 'Банки', 'Мобильный банк Т-Банка (ранее Тинькофф) для частных клиентов.', 4.9, '50M+', '', 'https://play.google.com/store/apps/details?id=com.idamob.tinkoff.android', 'https://apps.apple.com/ru/app/%D1%82-%D0%B1%D0%B0%D0%BD%D0%BA/id327942117', 'iOS, Android', 45),
    ('Альфа-Банк', 'Банки', 'Банковские операции, инвестиции и переводы Альфа-Банка.', 4.8, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.alfabank.mobile.android', 'https://apps.apple.com/ru/app/%D0%B0%D0%BB%D1%8C%D1%84%D0%B0-%D0%B1%D0%B0%D0%BD%D0%BA/id327909474', 'iOS, Android', 46),
    ('ВТБ Онлайн', 'Банки', 'Мобильный банк ВТБ: карты, вклады, кредиты, платежи.', 4.5, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.vtb24.mobilebanking.android', 'https://apps.apple.com/ru/app/%D0%B2%D1%82%D0%B1-%D0%BE%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD/id391088447', 'iOS, Android', 47),
    ('Газпромбанк', 'Банки', 'Банковское приложение Газпромбанка с управлением счетами.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.gazprombank.android.mobilebank.app', 'https://apps.apple.com/ru/app/%D0%B3%D0%B0%D0%B7%D0%BF%D1%80%D0%BE%D0%BC%D0%B1%D0%B0%D0%BD%D0%BA/id1435828109', 'iOS, Android', 48),
    ('Райффайзен', 'Банки', 'Мобильный банк Райффайзенбанка с расширенной аналитикой.', 4.7, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.raiffeisennews', 'https://apps.apple.com/ru/app/%D1%80%D0%B0%D0%B9%D1%84%D1%84%D0%B0%D0%B9%D0%B7%D0%B5%D0%BD/id891883838', 'iOS, Android', 49),
    ('Совкомбанк', 'Банки', 'Совкомбанк: карта Халва, кредиты, инвестиции и платежи.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.sovcombank.spa', 'https://apps.apple.com/ru/app/%D1%81%D0%BE%D0%B2%D0%BA%D0%BE%D0%BC%D0%B1%D0%B0%D0%BD%D0%BA/id1234091403', 'iOS, Android', 50),
    ('Россельхозбанк', 'Банки', 'Мобильный банк РСХБ с переводами и платежами.', 4.4, '5M+', '', 'https://play.google.com/store/apps/details?id=ru.rshb.mbank', 'https://apps.apple.com/ru/app/%D1%80%D1%81%D1%85%D0%B1-%D0%BE%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD/id1006807120', 'iOS, Android', 51),
    ('Открытие', 'Банки', 'Банк Открытие: управление счетами и накоплениями.', 4.5, '5M+', '', 'https://play.google.com/store/apps/details?id=com.openbank.open', 'https://apps.apple.com/ru/app/%D0%BE%D1%82%D0%BA%D1%80%D1%8B%D1%82%D0%B8%D0%B5/id406846628', 'iOS, Android', 52),
    ('Тинькофф Инвестиции', 'Финансы и инвестиции', 'Торговля акциями, ETF и облигациями с российского и зарубежных рынков.', 4.7, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.tinkoff.investing', 'https://apps.apple.com/ru/app/%D1%82-%D0%B8%D0%BD%D0%B2%D0%B5%D1%81%D1%82%D0%B8%D1%86%D0%B8%D0%B8/id1269495402', 'iOS, Android', 53),
    ('СберИнвестиции', 'Финансы и инвестиции', 'Инвестиционное приложение СберБанка.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.sberbank.sbbol', 'https://apps.apple.com/ru/app/%D1%81%D0%B1%D0%B5%D1%80%D0%B8%D0%BD%D0%B2%D0%B5%D1%81%D1%82%D0%B8%D1%86%D0%B8%D0%B8/id1483121459', 'iOS, Android', 54),
    ('ЮMoney', 'Финансы и инвестиции', 'Электронный кошелёк ЮMoney для онлайн-платежей и переводов.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.money.android', 'https://apps.apple.com/ru/app/%D1%8E%D0%BC%D0%B0%D0%BD%D0%B8/id487797003', 'iOS, Android', 55),

    -- Государственные сервисы
    ('Госуслуги', 'Государственные сервисы', 'Доступ к государственным услугам РФ в одном приложении.', 4.6, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.rostel', 'https://apps.apple.com/ru/app/%D0%B3%D0%BE%D1%81%D1%83%D1%81%D0%BB%D1%83%D0%B3%D0%B8/id1367959794', 'iOS, Android', 56),
    ('Налоги ФЛ', 'Государственные сервисы', 'Личный кабинет налогоплательщика ФНС России.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=com.gnivc.taxfl', 'https://apps.apple.com/ru/app/%D0%BD%D0%B0%D0%BB%D0%BE%D0%B3%D0%B8-%D1%84%D0%BB/id1217088403', 'iOS, Android', 57),
    ('Мой налог', 'Государственные сервисы', 'Приложение для самозанятых: учёт доходов и отчётность ФНС.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=com.gnivc.selfemployed', 'https://apps.apple.com/ru/app/%D0%BC%D0%BE%D0%B9-%D0%BD%D0%B0%D0%BB%D0%BE%D0%B3/id1437518854', 'iOS, Android', 58),
    ('Госуслуги Авто', 'Государственные сервисы', 'Штрафы ГИБДД, СТС и документы на авто.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.rostelecom.gosuslugi.pdd', 'https://apps.apple.com/ru/app/%D0%B3%D0%BE%D1%81%D1%83%D1%81%D0%BB%D1%83%D0%B3%D0%B8-%D0%B0%D0%B2%D1%82%D0%BE/id1576263600', 'iOS, Android', 59),
    ('Электронный дневник', 'Государственные сервисы', 'Оценки, расписание и задания школьников.', 4.2, '10M+', '', 'https://play.google.com/store/search?q=%D0%AD%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D1%8B%D0%B9+%D0%B4%D0%BD%D0%B5%D0%B2%D0%BD%D0%B8%D0%BA&c=apps', 'https://apps.apple.com/ru/search?term=%D1%8D%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D1%8B%D0%B9+%D0%B4%D0%BD%D0%B5%D0%B2%D0%BD%D0%B8%D0%BA', 'iOS, Android', 60),

    -- Онлайн-кинотеатры и видео
    ('Кинопоиск', 'Онлайн-кинотеатры', 'Фильмы, сериалы и мультфильмы с подпиской Яндекс Плюс.', 4.8, '50M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.mobile.kinopoisk', 'https://apps.apple.com/ru/app/%D0%BA%D0%B8%D0%BD%D0%BE%D0%BF%D0%BE%D0%B8%D1%81%D0%BA/id1054804692', 'iOS, Android', 61),
    ('Okko', 'Онлайн-кинотеатры', 'Онлайн-кинотеатр с премьерами и эксклюзивами.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.more.play', 'https://apps.apple.com/ru/app/okko/id864484337', 'iOS, Android', 62),
    ('ivi', 'Онлайн-кинотеатры', 'Тысячи фильмов и сериалов в HD и 4K.', 4.6, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.ivi.client', 'https://apps.apple.com/ru/app/ivi/id417620158', 'iOS, Android', 63),
    ('Start', 'Онлайн-кинотеатры', 'Онлайн-кинотеатр с оригинальными сериалами START.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.start.androidmobile', 'https://apps.apple.com/ru/app/start-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC%D1%8B-%D0%B8-%D1%81%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/id1393486377', 'iOS, Android', 64),
    ('Premier', 'Онлайн-кинотеатры', 'Онлайн-кинотеатр с проектами ТНТ, ТВ-3 и СТС.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=one.premier.handheld', 'https://apps.apple.com/ru/app/premier-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC%D1%8B-%D0%B8-%D1%81%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/id1442538527', 'iOS, Android', 65),
    ('Wink', 'Онлайн-кинотеатры', 'ТВ и кино от Ростелекома.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.rt.video.app.mobile', 'https://apps.apple.com/ru/app/wink-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC%D1%8B-%D1%81%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B-%D1%82%D0%B2/id1352463997', 'iOS, Android', 66),
    ('Amediateka', 'Онлайн-кинотеатры', 'Премиальные сериалы HBO и Showtime на русском.', 4.5, '5M+', '', 'https://play.google.com/store/apps/details?id=com.amediateka.android', 'https://apps.apple.com/ru/app/amediateka/id985335374', 'iOS, Android', 67),
    ('KION', 'Онлайн-кинотеатры', 'Онлайн-кинотеатр от МТС с собственными шоу.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.mts.mtstv', 'https://apps.apple.com/ru/app/kion-%D1%84%D0%B8%D0%BB%D1%8C%D0%BC%D1%8B-%D1%81%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B-%D1%82%D0%B2/id1447304728', 'iOS, Android', 68),

    -- Музыка и подкасты
    ('Яндекс Музыка', 'Музыка', 'Стриминг музыки и подкастов с подпиской Яндекс Плюс.', 4.8, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.music', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BC%D1%83%D0%B7%D1%8B%D0%BA%D0%B0/id1065050732', 'iOS, Android', 69),
    ('VK Музыка', 'Музыка', 'Миллионы треков, плейлистов и подкастов.', 4.5, '100M+', '', 'https://play.google.com/store/apps/details?id=com.vk.music', 'https://apps.apple.com/ru/app/vk-%D0%BC%D1%83%D0%B7%D1%8B%D0%BA%D0%B0-%D0%BF%D0%BE%D0%B4%D0%BA%D0%B0%D1%81%D1%82%D1%8B-%D0%BA%D0%BD%D0%B8%D0%B3%D0%B8/id1561645346', 'iOS, Android', 70),
    ('Звук', 'Музыка', 'Российский музыкальный сервис от СберДевайсов.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=com.zvuk.mobile', 'https://apps.apple.com/ru/app/%D0%B7%D0%B2%D1%83%D0%BA-%D0%BC%D1%83%D0%B7%D1%8B%D0%BA%D0%B0-%D0%B8-%D0%BF%D0%BE%D0%B4%D0%BA%D0%B0%D1%81%D1%82%D1%8B/id575051909', 'iOS, Android', 71),
    ('МТС Music', 'Музыка', 'Музыкальный сервис МТС с офлайн-режимом.', 4.3, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.mts.music.android', 'https://apps.apple.com/ru/app/%D0%BC%D1%82%D1%81-music/id1232297112', 'iOS, Android', 72),

    -- Телеком и связь
    ('Мой МТС', 'Телеком', 'Управление тарифом, услугами и балансом МТС.', 4.6, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.mts.mymts', 'https://apps.apple.com/ru/app/%D0%BC%D0%BE%D0%B9-%D0%BC%D1%82%D1%81/id505809918', 'iOS, Android', 73),
    ('МегаФон', 'Телеком', 'Управление тарифом и услугами МегаФона.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.megafon.mlk', 'https://apps.apple.com/ru/app/%D0%BC%D0%B5%D0%B3%D0%B0%D1%84%D0%BE%D0%BD/id509983276', 'iOS, Android', 74),
    ('Мой Билайн', 'Телеком', 'Управление тарифом и услугами Билайна.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.beeline.services', 'https://apps.apple.com/ru/app/%D0%BC%D0%BE%D0%B9-%D0%B1%D0%B8%D0%BB%D0%B0%D0%B9%D0%BD/id595390437', 'iOS, Android', 75),
    ('Tele2', 'Телеком', 'Управление номером Tele2: тариф, услуги, роуминг.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.tele2.mytele2', 'https://apps.apple.com/ru/app/tele2-%D1%80%D0%BE%D1%81%D1%81%D0%B8%D1%8F/id721961923', 'iOS, Android', 76),
    ('Yota', 'Телеком', 'Приложение оператора Yota для управления тарифом.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.yota.android', 'https://apps.apple.com/ru/app/yota/id623998081', 'iOS, Android', 77),
    ('Ростелеком', 'Телеком', 'Интернет, ТВ и домашние услуги Ростелекома.', 4.2, '5M+', '', 'https://play.google.com/store/apps/details?id=ru.rt.mlk', 'https://apps.apple.com/ru/app/%D1%80%D0%BE%D1%81%D1%82%D0%B5%D0%BB%D0%B5%D0%BA%D0%BE%D0%BC/id1434729033', 'iOS, Android', 78),

    -- Путешествия и транспорт
    ('Aviasales', 'Путешествия', 'Поиск дешёвых авиабилетов по всем авиакомпаниям.', 4.8, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.aviasales', 'https://apps.apple.com/ru/app/aviasales/id378581500', 'iOS, Android', 79),
    ('Tutu', 'Путешествия', 'Билеты на поезда, автобусы и самолёты по России.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.tutu.tutu_tickets', 'https://apps.apple.com/ru/app/tutu-ru-%D0%B1%D0%B8%D0%BB%D0%B5%D1%82%D1%8B-%D0%BD%D0%B0-%D0%BF%D0%BE%D0%B5%D0%B7%D0%B4/id583459055', 'iOS, Android', 80),
    ('РЖД Пассажирам', 'Путешествия', 'Билеты на поезда РЖД и управление поездками.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.rzd.pass', 'https://apps.apple.com/ru/app/%D1%80%D0%B6%D0%B4-%D0%BF%D0%B0%D1%81%D1%81%D0%B0%D0%B6%D0%B8%D1%80%D0%B0%D0%BC/id880495208', 'iOS, Android', 81),
    ('Aeroflot', 'Путешествия', 'Авиабилеты и онлайн-регистрация на рейсы Аэрофлота.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=com.aeroflot', 'https://apps.apple.com/ru/app/aeroflot/id400960765', 'iOS, Android', 82),
    ('S7 Airlines', 'Путешествия', 'Авиабилеты и бонусная программа S7 Priority.', 4.6, '5M+', '', 'https://play.google.com/store/apps/details?id=ru.s7.android.s7', 'https://apps.apple.com/ru/app/s7-airlines/id450141901', 'iOS, Android', 83),
    ('Яндекс Путешествия', 'Путешествия', 'Отели, авиа и ж/д билеты с кэшбэком Яндекс Плюса.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.travel.android', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BF%D1%83%D1%82%D0%B5%D1%88%D0%B5%D1%81%D1%82%D0%B2%D0%B8%D1%8F/id1510548032', 'iOS, Android', 84),
    ('Ostrovok', 'Путешествия', 'Поиск и бронирование отелей по всему миру.', 4.5, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.ostrovok.android', 'https://apps.apple.com/ru/app/%D0%BE%D1%81%D1%82%D1%80%D0%BE%D0%B2%D0%BE%D0%BA-ru-%D0%B1%D1%80%D0%BE%D0%BD%D1%8C-%D0%BE%D1%82%D0%B5%D0%BB%D0%B5%D0%B9/id1165097935', 'iOS, Android', 85),

    -- Образование
    ('Учи.ру', 'Образование', 'Интерактивные курсы для школьников.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.uchi.parents', 'https://apps.apple.com/ru/app/%D1%83%D1%87%D0%B8-%D1%80%D1%83/id1436586038', 'iOS, Android', 86),
    ('Яндекс Практикум', 'Образование', 'Онлайн-образование от Яндекса: IT, аналитика, дизайн.', 4.5, '5M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.praktikum', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%BF%D1%80%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D1%83%D0%BC/id1571677901', 'iOS, Android', 87),
    ('Skyeng', 'Образование', 'Онлайн-школа английского языка.', 4.7, '5M+', '', 'https://play.google.com/store/apps/details?id=skyeng.words', 'https://apps.apple.com/ru/app/skyeng-%D0%B0%D0%BD%D0%B3%D0%BB%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9/id1071622391', 'iOS, Android', 88),
    ('Duolingo', 'Образование', 'Изучение языков в игровой форме.', 4.8, '500M+', '', 'https://play.google.com/store/apps/details?id=com.duolingo', 'https://apps.apple.com/ru/app/duolingo-language-lessons/id570060128', 'iOS, Android', 89),
    ('Фоксфорд', 'Образование', 'Онлайн-репетитор и школьные курсы.', 4.5, '5M+', '', 'https://play.google.com/store/apps/details?id=ru.foxford.school', 'https://apps.apple.com/ru/app/%D1%84%D0%BE%D0%BA%D1%81%D1%84%D0%BE%D1%80%D0%B4/id1448017551', 'iOS, Android', 90),

    -- Здоровье и фитнес
    ('СберЗдоровье', 'Здоровье', 'Онлайн-консультации врачей и запись в клиники.', 4.6, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.docdoc.docdocapp', 'https://apps.apple.com/ru/app/%D1%81%D0%B1%D0%B5%D1%80%D0%B7%D0%B4%D0%BE%D1%80%D0%BE%D0%B2%D1%8C%D0%B5/id596072993', 'iOS, Android', 91),
    ('ЕМИАС', 'Здоровье', 'Запись к врачу в Москве и медкарта.', 4.4, '10M+', '', 'https://play.google.com/store/apps/details?id=ru.mos.emias', 'https://apps.apple.com/ru/app/%D0%B5%D0%BC%D0%B8%D0%B0%D1%81-%D0%BC%D0%BE%D1%81/id1226316581', 'iOS, Android', 92),
    ('FitStars', 'Фитнес', 'Домашние тренировки с тренерами онлайн.', 4.7, '5M+', '', 'https://play.google.com/store/apps/details?id=com.fitstars.mobile', 'https://apps.apple.com/ru/app/fitstars-%D1%81%D1%82%D1%83%D0%B4%D0%B8%D1%8F-%D1%84%D0%B8%D1%82%D0%BD%D0%B5%D1%81%D0%B0/id1512729030', 'iOS, Android', 93),

    -- Облако, офис и продуктивность
    ('Яндекс Диск', 'Облако и офис', 'Облачное хранилище файлов и фото.', 4.6, '100M+', '', 'https://play.google.com/store/apps/details?id=ru.yandex.disk', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%B4%D0%B8%D1%81%D0%BA/id379006645', 'iOS, Android', 94),
    ('Cloud Mail.ru', 'Облако и офис', 'Облачное хранилище от Mail.ru с бесплатным объёмом.', 4.5, '50M+', '', 'https://play.google.com/store/apps/details?id=ru.mail.cloud', 'https://apps.apple.com/ru/app/cloud-mail-ru/id646502063', 'iOS, Android', 95),
    ('Microsoft Office', 'Облако и офис', 'Word, Excel и PowerPoint в одном приложении.', 4.6, '1B+', '', 'https://play.google.com/store/apps/details?id=com.microsoft.office.officehubrow', 'https://apps.apple.com/ru/app/microsoft-365-office/id541164041', 'iOS, Android', 96),

    -- Браузеры и утилиты
    ('Яндекс Браузер', 'Браузеры', 'Браузер Яндекса с защитой и голосовым помощником Алисой.', 4.6, '500M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.browser', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D0%B1%D1%80%D0%B0%D1%83%D0%B7%D0%B5%D1%80/id483693909', 'iOS, Android', 97),
    ('Chrome', 'Браузеры', 'Быстрый браузер Google с синхронизацией.', 4.3, '10B+', '', 'https://play.google.com/store/apps/details?id=com.android.chrome', 'https://apps.apple.com/ru/app/google-chrome/id535886823', 'iOS, Android', 98),
    ('Opera', 'Браузеры', 'Браузер с бесплатным VPN и блокировщиком рекламы.', 4.5, '500M+', '', 'https://play.google.com/store/apps/details?id=com.opera.browser', 'https://apps.apple.com/ru/app/opera-browser-fast-private/id1411869974', 'iOS, Android', 99),
    ('Алиса', 'Голосовые ассистенты', 'Голосовой помощник Яндекса с умными навыками.', 4.7, '50M+', '', 'https://play.google.com/store/apps/details?id=com.yandex.searchapp', 'https://apps.apple.com/ru/app/%D1%8F%D0%BD%D0%B4%D0%B5%D0%BA%D1%81-%D1%81-%D0%B0%D0%BB%D0%B8%D1%81%D0%BE%D0%B9/id1050704155', 'iOS, Android', 100);

END $$;

COMMIT;
