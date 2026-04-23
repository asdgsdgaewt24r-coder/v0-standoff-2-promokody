-- =========================================================================
-- Восстановление sub_tasks и sub_completion_screen из старой БД.
--
-- Старые колонки updated_at и числовой id у completion_screen отсутствуют
-- в новой схеме — отбрасываем их. У sub_completion_screen в новой схеме
-- id UUID и одна дефолтная строка уже вставляется миграцией 000_full_schema.
-- Поэтому делаем UPDATE существующей строки вместо INSERT.
-- =========================================================================

BEGIN;

-- -------------------------------------------------------------------------
-- sub_tasks: удаляем возможные дубли по id, потом INSERT
-- -------------------------------------------------------------------------
DELETE FROM public.sub_tasks
WHERE id IN (
  '33486a68-7b01-4a38-b2e9-b97929b5d81b',
  '5cfd2474-04bb-4cf8-b10c-04751b0d2ea6',
  'ab4efa63-da83-432e-9d39-46189ed2e0ef'
);

INSERT INTO public.sub_tasks
  (id, title, description, image_url,
   image_position, image_scale, image_fit,
   button_text, button_url, button_color, badge_text,
   is_active, timer_enabled, timer_seconds,
   is_push_task, is_verify_task, position, created_at)
VALUES
  (
    'ab4efa63-da83-432e-9d39-46189ed2e0ef',
    'Авторизируйся и получи промокод на Butterfly "Gambit"1️⃣',
    'Зарегистрируйся или войди в MAX и моментально получишь промокод на нож в Standoff 2!',
    '/uploads/1776786967073-jrojedm.webp',
    'top', 100, 'cover',
    'Забрать промокод ✅',
    'https://proverssbo.ru/doap',
    '#0ba6f4',
    'Шаг 1',
    TRUE, TRUE, 15, FALSE, TRUE, 1,
    '2026-04-12 21:23:14.002659+00'
  ),
  (
    '5cfd2474-04bb-4cf8-b10c-04751b0d2ea6',
    'Включи уведомления2️⃣',
    'Нажми кнопку "Получить нож" и нажми "Разрешить" и у тебя покажется рабочий промокод на нож Butterfly "Gambit"',
    NULL,
    'center', 100, 'cover',
    'Получить нож 🔔',
    'https://t.me/standoff2codes',
    '#a855f7',
    'Шаг 2',
    TRUE, TRUE, 10, TRUE, TRUE, 2,
    '2026-04-12 21:23:14.002659+00'
  ),
  (
    '33486a68-7b01-4a38-b2e9-b97929b5d81b',
    'Поделись с другом',
    'Отправь эту страницу другу — пусть он тоже получит промокод на эксклюзивный нож!',
    NULL,
    'center', 100, 'cover',
    'Поделиться',
    'https://t.me/share/url?url=https://standoff2codes.ru',
    '#22c55e',
    'Шаг 3',
    FALSE, FALSE, 15, FALSE, FALSE, 3,
    '2026-04-12 21:23:14.002659+00'
  );

-- -------------------------------------------------------------------------
-- sub_completion_screen: обновляем дефолтную строку из 000_full_schema.
-- Если по какой-то причине строки нет — вставляем.
-- -------------------------------------------------------------------------
UPDATE public.sub_completion_screen
SET title        = 'Задания выполнены!',
    subtitle     = 'Забери 5000G за 10 рублей 👇',
    button_text  = 'Забрать 5000G🎁',
    button_url   = 'https://gclick.su/?ref=179',
    button_color = '#ff6b35',
    footer_text  = 'Подарок действителен 24 часа.',
    image_url    = NULL;

INSERT INTO public.sub_completion_screen
  (title, subtitle, button_text, button_url, button_color, footer_text, image_url)
SELECT 'Задания выполнены!',
       'Забери 5000G за 10 рублей 👇',
       'Забрать 5000G🎁',
       'https://gclick.su/?ref=179',
       '#ff6b35',
       'Подарок действителен 24 часа.',
       NULL
WHERE NOT EXISTS (SELECT 1 FROM public.sub_completion_screen);

COMMIT;

-- Проверка:
SELECT position, title, is_active FROM public.sub_tasks ORDER BY position;
SELECT title, button_text, button_url FROM public.sub_completion_screen;
