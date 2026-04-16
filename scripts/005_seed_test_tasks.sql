-- ╔═══════════════════════════════════════════════════════════════╗
-- ║ Seed 2 TEST tasks for /sub page                              ║
-- ║ Will be removed on user command "гром"                        ║
-- ║ Fixed UUIDs for easy cleanup                                  ║
-- ╚═══════════════════════════════════════════════════════════════╝

-- Remove any existing test tasks first (idempotent)
DELETE FROM sub_tasks WHERE id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222'
);

-- Task 1 — Subscribe to Telegram channel
INSERT INTO sub_tasks (
  id, title, description, image_url,
  button_text, button_url, button_color, badge_text,
  is_active, position,
  timer_enabled, timer_seconds,
  is_push_task, is_verify_task
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'ТЕСТ: Подпишись на Telegram-канал',
  'Подпишись на канал с новыми раздачами ножей в Standoff 2 и получай уведомления первым.',
  NULL,
  'Подписаться',
  'https://t.me/standoff2codes',
  '#ff6b35',
  'ТЕСТ',
  TRUE,
  1,
  TRUE,
  10,
  FALSE,
  FALSE
);

-- Task 2 — Push-notification subscription
INSERT INTO sub_tasks (
  id, title, description, image_url,
  button_text, button_url, button_color, badge_text,
  is_active, position,
  timer_enabled, timer_seconds,
  is_push_task, is_verify_task
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'ТЕСТ: Разреши уведомления',
  'Нажми «Разрешить», чтобы получать промокоды и напоминания о новых раздачах.',
  NULL,
  'Разрешить уведомления',
  '#',
  '#3b82f6',
  'ТЕСТ',
  TRUE,
  2,
  FALSE,
  0,
  TRUE,
  FALSE
);

SELECT id, position, title FROM sub_tasks WHERE badge_text = 'ТЕСТ' ORDER BY position;
