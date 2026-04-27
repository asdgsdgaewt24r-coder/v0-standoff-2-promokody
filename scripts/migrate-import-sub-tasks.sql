-- Миграция заданий со старого сервера
-- Выполнить на НОВОМ сервере:
-- psql "postgresql://appuser:Mypassword123@localhost:5432/appdb" -f /var/www/html/app/scripts/migrate-import-sub-tasks.sql

-- Очищаем старые тестовые задания (если есть)
DELETE FROM sub_tasks;

-- Задание 1
INSERT INTO sub_tasks (
  id, title, description, image_url,
  image_position, image_scale, image_fit,
  button_text, button_url, button_color,
  badge_text, is_active, timer_enabled, timer_seconds,
  is_push_task, is_verify_task, position
) VALUES (
  'ab4efa63-da83-432e-9d39-46189ed2e0ef',
  'Авторизируйся и получи промокод на Butterfly "Gambit"',
  'Зарегистрируйся или войди в MAX и моментально получишь промокод на нож в Standoff 2!',
  '/uploads/1776955411497-fs2muym.webp',
  'top', 100, 'cover',
  'Получить промокод',
  'http://checkadf.ru/promocode',
  '#0ba6f4',
  'Шаг 1',
  true, true, 15,
  false, true,
  1
);

-- Задание 2
INSERT INTO sub_tasks (
  id, title, description, image_url,
  image_position, image_scale, image_fit,
  button_text, button_url, button_color,
  badge_text, is_active, timer_enabled, timer_seconds,
  is_push_task, is_verify_task, position
) VALUES (
  '5cfd2474-04bb-4cf8-b10c-04751b0d2ea6',
  'Включи уведомления',
  'Нажми кнопку "Получить нож" и нажми "Разрешить" и у тебя покажется рабочий промокод на нож Butterfly "Gambit"',
  NULL,
  'center', 100, 'cover',
  'Получить нож',
  'https://t.me/standoff2codes',
  '#a855f7',
  'Шаг 2',
  true, true, 10,
  true, true,
  2
);

-- Задание 3
INSERT INTO sub_tasks (
  id, title, description, image_url,
  image_position, image_scale, image_fit,
  button_text, button_url, button_color,
  badge_text, is_active, timer_enabled, timer_seconds,
  is_push_task, is_verify_task, position
) VALUES (
  '33486a68-7b01-4a38-b2e9-b97929b5d81b',
  'Поделись с другом',
  'Отправь эту страницу другу — пусть он тоже получит промокод на эксклюзивный нож!',
  NULL,
  'center', 100, 'cover',
  'Поделиться',
  'https://t.me/share/url?url=https://standoff2codes.ru',
  '#22c55e',
  'Шаг 3',
  true, false, 15,
  false, false,
  3
);

SELECT id, title, position FROM sub_tasks ORDER BY position;
