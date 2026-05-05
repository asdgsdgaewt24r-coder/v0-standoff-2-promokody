# База данных — полная схема

> Установка с нуля: `psql "$DATABASE_URL" -f scripts/INSTALL.sql`  
> Затем создай администратора: `POST /api/admin/setup { username, password }`

---

## Таблицы

### 1. `site_settings` — настройки сайта (ровно 1 строка, `id = 1`)

| Колонка | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `BIGINT` PK | `1` | Всегда 1 (CONSTRAINT single_row) |
| `redirect_url` | `TEXT NOT NULL` | `'https://t.me/standoff2codes'` | Финальный редирект при клике на CTA |
| `active_landing` | `TEXT NOT NULL` | `'hrc'` | Текущий лендинг. CHECK: `knife`, `knife2`, `hrc` |
| `push_prompt_on_cta` | `BOOLEAN NOT NULL` | `FALSE` | Показывать push-баннер при клике на CTA |
| `protection_master_enabled` | `BOOLEAN NOT NULL` | `TRUE` | Мастер-переключатель защиты (устарело) |
| `reg_redirect_url` | `TEXT NOT NULL` | `''` | Редирект для OneWin (устарело) |

**API:** `GET /api/site-settings` (публично — только `redirect_url`, `active_landing`, `push_prompt_on_cta`), `PATCH /api/site-settings` (только админ, поля: `redirect_url`, `active_landing`, `push_prompt_on_cta`)

---

### 2. `hrc_settings` — настройки лендинга HRC (1 строка, `id = 1`)

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `INTEGER` PK | Всегда 1 |
| `badge_text` | `TEXT NOT NULL` | Текст бейджа |
| `title_line_1/2` | `TEXT NOT NULL` | Заголовки |
| `subtitle` | `TEXT NOT NULL` | Подзаголовок |
| `cta_text`, `cta_url`, `cta_note` | `TEXT NOT NULL` | Кнопка CTA |
| `stat_1..4_value/label` | `TEXT NOT NULL` | 4 статистики |
| `feature_1..4_title/desc` | `TEXT NOT NULL` | 4 фичи |
| `bottom_title`, `bottom_subtitle` | `TEXT NOT NULL` | Нижняя секция |
| `bottom_cta_text`, `bottom_cta_url` | `TEXT NOT NULL` | Нижняя кнопка |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Время последнего изменения |

---

### 3. `admin_users` — администраторы

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | `gen_random_uuid()` |
| `username` | `TEXT NOT NULL UNIQUE` | Логин |
| `password_hash` | `TEXT NOT NULL` | bcrypt хеш |
| `created_at` | `TIMESTAMPTZ NOT NULL` | Дата создания |
| `last_login` | `TIMESTAMPTZ` | Последний вход |

**API:** `POST /api/admin/setup`, `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`

---

### 4. `admin_sessions` — активные сессии

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `user_id` | `UUID NOT NULL` | FK → `admin_users.id` CASCADE DELETE |
| `token` | `TEXT NOT NULL UNIQUE` | Случайные 32 байта hex |
| `expires_at` | `TIMESTAMPTZ NOT NULL` | Срок действия (7 дней) |
| `ip_address`, `user_agent` | `TEXT` | Для аудита |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**Индексы:** `token`, `expires_at`

---

### 5. `admin_login_attempts` — лог попыток входа

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `username` | `TEXT NOT NULL` | |
| `success` | `BOOLEAN NOT NULL` | Успешно или нет |
| `ip_address` | `TEXT` | IP попытки |
| `attempted_at` | `TIMESTAMPTZ NOT NULL` | |

**Индексы:** `(ip_address, attempted_at DESC)`, `(attempted_at DESC)`

---

### 6. `analytics` — лёгкая аналитика (visit/click)

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `visitor_id` | `TEXT NOT NULL` | ID из localStorage |
| `event_type` | `TEXT NOT NULL` | CHECK: `'visit'`, `'click'` |
| `utm_source/medium/campaign/content` | `TEXT` | UTM параметры |
| `device_type`, `browser`, `os` | `TEXT` | Устройство |
| `country`, `city` | `TEXT` | Гео из Vercel/CF заголовков |
| `referrer`, `page_url` | `TEXT` | |
| `session_id` | `TEXT` | |
| `landing_type` | `TEXT` | `knife`, `knife2`, `hrc`, `sub`, `brawl`, `brawl-pass` |
| `ip_address` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `POST /api/analytics` (публично), `GET /api/analytics/list` (админ), `DELETE /api/analytics/reset` (админ)

---

### 7. `visitor_logs` — детальный лог посетителей

Самая большая таблица. Создаётся записью в `POST /api/track`, обновляется в `PATCH /api/track`.

**Колонки (сгруппировано):**

- **Идентификация:** `id UUID PK`, `visitor_id TEXT`, `session_id TEXT`
- **Сеть:** `ip TEXT NOT NULL`, `ip_chain`, `country`, `region`, `city`, `isp`, `asn`, `is_datacenter BOOLEAN`
- **Устройство / UA:** `user_agent`, `device_type`, `browser`, `browser_version`, `os`, `os_version`, `screen_width/height INT`, `viewport_width/height INT`, `pixel_ratio NUMERIC(4,2)`, `timezone`, `language`, `touch_support BOOLEAN`, `hardware_concurrency INT`
- **Источник трафика:** `page_url`, `referrer`, `utm_source/medium/campaign/content/term`, `yclid`, `gclid`, `landing_type`
- **First-touch:** `original_referrer/page_url/utm_source/medium/campaign/content/term/yclid/gclid`
- **Классифицированный источник:** `referrer_host TEXT`, `traffic_source TEXT`
- **Яндекс.Директ макросы:** `ad_placement`, `ad_source_type`, `ad_position_type`, `ad_device_type`, `ad_region_name`, `ad_campaign_name`, `ad_ad_id`, `ad_keyword`
- **Поведение:** `clicked BOOLEAN DEFAULT FALSE`, `first_click_ms INT`, `time_on_page_ms INT`, `mouse_moves INT DEFAULT 0`, `scroll_depth INT`
- **Классификация:** `labels TEXT[] DEFAULT '{}'`, `risk_score INT DEFAULT 0`
- **Флаги:** `is_blocked BOOLEAN DEFAULT FALSE`, `notes TEXT`
- **Временны́е метки:** `created_at TIMESTAMPTZ NOT NULL`, `updated_at TIMESTAMPTZ NOT NULL`

**Вью:** `visitor_logs_ip_summary` — агрегат по IP

**Индексы:** 10 индексов на `created_at`, `ip`, `labels (GIN)`, `utm_source`, `landing_type`, `session_id`, `risk_score`, `(ip, created_at)`, `traffic_source`, `referrer_host`, `ad_placement`, `ad_source_type`

**API:** `GET /api/admin/visitor-logs` (json/csv/ips форматы, множество фильтров), `POST /api/admin/visitor-logs/action`, `POST /api/admin/visitor-logs/purge`

---

### 8. `push_subscriptions` — Web Push подписки

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `endpoint` | `TEXT NOT NULL UNIQUE` | Push endpoint браузера |
| `p256dh` | `TEXT NOT NULL` | Публичный ключ |
| `auth` | `TEXT NOT NULL` | Auth секрет |
| `user_agent` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

---

### 9. `push_notifications` — история рассылок

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `title`, `body` | `TEXT NOT NULL` | Заголовок и текст |
| `image_url`, `action_url` | `TEXT` | |
| `btn1_label`, `btn2_label` | `TEXT` | Кнопки действий |
| `recipient_count` | `INTEGER NOT NULL DEFAULT 0` | Успешно отправлено |
| `status` | `TEXT NOT NULL DEFAULT 'sent'` | CHECK: `'sent'`, `'failed'` |
| `sent_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `POST /api/push/subscribe`, `POST /api/push/unsubscribe`, `POST /api/push/send` (админ), `GET /api/push/history` (админ), `GET /api/push/count` (админ)

---

### 10. `reviews` — отзывы для лендингов /sub, /knife, /knife2, /hrc

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `username` | `TEXT NOT NULL` | Имя пользователя |
| `avatar` | `TEXT NOT NULL DEFAULT 'A'` | Первая буква для аватара |
| `text` | `TEXT NOT NULL` | Текст отзыва |
| `rating` | `INTEGER NOT NULL DEFAULT 5` | CHECK: 1–5 |
| `is_visible` | `BOOLEAN NOT NULL DEFAULT TRUE` | Виден ли публично |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `GET /api/reviews` (публично), `POST /api/reviews` (админ), `PATCH /api/reviews/[id]` (админ), `DELETE /api/reviews/[id]` (админ)

---

### 11. `sub_tasks` — задания страницы /sub

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `title` | `TEXT NOT NULL` | |
| `description` | `TEXT` | |
| `image_url` | `TEXT` | |
| `image_position` | `TEXT NOT NULL DEFAULT 'center'` | |
| `image_scale` | `INTEGER NOT NULL DEFAULT 100` | |
| `image_fit` | `TEXT NOT NULL DEFAULT 'cover'` | |
| `button_text` | `TEXT NOT NULL DEFAULT 'Перейти'` | |
| `button_url` | `TEXT NOT NULL DEFAULT '#'` | |
| `button_color` | `TEXT NOT NULL DEFAULT '#ff6b35'` | |
| `badge_text` | `TEXT` | Текст бейджа |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | |
| `timer_enabled` | `BOOLEAN NOT NULL DEFAULT FALSE` | |
| `timer_seconds` | `INTEGER NOT NULL DEFAULT 15` | |
| `is_push_task` | `BOOLEAN NOT NULL DEFAULT FALSE` | Задание = подписаться на push |
| `is_verify_task` | `BOOLEAN NOT NULL DEFAULT FALSE` | Задание с верификацией |
| `position` | `INTEGER NOT NULL DEFAULT 0` | Порядок сортировки |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `GET /api/sub-tasks` (публично), `POST /api/sub-tasks` (админ), `PATCH /api/sub-tasks/[id]` (админ), `DELETE /api/sub-tasks/[id]` (админ)

---

### 12. `sub_completion_screen` — финальный экран /sub (1 строка, UUID PK)

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | Случайный UUID (возвращается GET) |
| `title` | `TEXT NOT NULL DEFAULT 'Поздравляем!'` | |
| `subtitle` | `TEXT NOT NULL` | |
| `button_text` | `TEXT NOT NULL` | |
| `button_url` | `TEXT NOT NULL` | |
| `button_color` | `TEXT NOT NULL DEFAULT '#ff6b35'` | |
| `footer_text` | `TEXT NOT NULL` | |
| `image_url` | `TEXT` | |

**API:** `GET /api/completion-screen` (публично), `PATCH /api/completion-screen` (админ, требует `id`)

---

### 13. `short_links` — короткие ссылки (/go/[code])

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `code` | `TEXT NOT NULL UNIQUE` | Короткий код |
| `target_url` | `TEXT NOT NULL` | Куда редиректить |
| `label` | `TEXT` | Описание для админки |
| `clicks` | `BIGINT NOT NULL DEFAULT 0` | Счётчик кликов |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `GET/POST /api/short-links` (список/создать, только админ), `GET /api/short-links/by-code?code=X` (публично — для редиректа), `PATCH/DELETE /api/short-links/[id]` (только админ)

---

### 14. `promo_categories` — категории промокодов

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL` PK | |
| `name` | `TEXT NOT NULL` | Название |
| `slug` | `TEXT NOT NULL UNIQUE` | URL-слаг |
| `icon` | `TEXT` | Иконка (emoji) |
| `sort_order` | `INT NOT NULL DEFAULT 0` | |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

---

### 15. `promo_codes` — промокоды

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL` PK | |
| `category_id` | `INT` | FK → `promo_categories.id` SET NULL |
| `service_name` | `TEXT NOT NULL` | |
| `service_description` | `TEXT` | |
| `code` | `TEXT` | Сам промокод |
| `discount` | `TEXT` | Описание скидки |
| `partner_url` | `TEXT` | |
| `expires_at` | `DATE` | |
| `sort_order` | `INT NOT NULL DEFAULT 0` | |
| `is_active` | `BOOLEAN NOT NULL DEFAULT TRUE` | |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

---

### 16. `blocked_placements` — заблокированные RSA-площадки

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `UUID` PK | |
| `placement` | `TEXT NOT NULL UNIQUE` | Домен площадки (lowercase) |
| `reason` | `TEXT` | Причина блокировки |
| `stats_json` | `JSONB` | Статистика на момент блокировки |
| `source` | `TEXT NOT NULL DEFAULT 'manual'` | `'manual'` или `'auto'` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `GET/POST/DELETE /api/admin/blocked-placements` (только админ)

---

### 17. `brawl_tasks` — задания страницы /brawl

Аналог `sub_tasks`. Те же колонки, `button_color DEFAULT '#FFD700'`, `timer_seconds DEFAULT 15`.

**API:** `GET /api/brawl-tasks` (публично), `POST /api/brawl-tasks` (админ), `PATCH/DELETE /api/brawl-tasks/[id]` (админ)

---

### 18. `brawl_completion_screen` — финальный экран /brawl (1 строка, `id = 1`)

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL` PK | Всегда 1 |
| `title` | `TEXT NOT NULL` | |
| `subtitle` | `TEXT NOT NULL` | |
| `button_text` | `TEXT NOT NULL` | |
| `button_url` | `TEXT NOT NULL DEFAULT '#'` | |
| `button_color` | `TEXT NOT NULL DEFAULT '#FFD700'` | |
| `footer_text` | `TEXT NOT NULL` | |
| `image_url` | `TEXT` | |

**API:** `GET /api/brawl-completion-screen` (публично), `PATCH /api/brawl-completion-screen` (админ, требует `id: 1`)

---

### 19. `brawl_reviews` — отзывы страницы /brawl

Аналог `reviews` с `SERIAL PRIMARY KEY` (вместо UUID).

| Колонка | Тип | Описание |
|---|---|---|
| `id` | `SERIAL` PK | Auto-increment integer |
| `username` | `TEXT NOT NULL` | |
| `avatar` | `TEXT NOT NULL DEFAULT 'A'` | |
| `text` | `TEXT NOT NULL` | |
| `rating` | `INTEGER NOT NULL DEFAULT 5` | CHECK: 1–5 |
| `is_visible` | `BOOLEAN NOT NULL DEFAULT TRUE` | |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

**API:** `GET /api/brawl-reviews` (публично), `POST /api/brawl-reviews` (админ), `PATCH/DELETE /api/brawl-reviews/[id]` (админ)

---

## Вью

### `visitor_logs_ip_summary`

Агрегат посещений по IP: `ip`, `visits`, `clicks`, `max_risk`, `first_seen`, `last_seen`, `all_labels`.

---

## Индексы (итого 30+)

Каждая часто фильтруемая колонка покрыта индексом. Полный список в `INSTALL.sql`. Самые важные:
- `visitor_logs`: `(created_at DESC)`, `ip`, `labels GIN`, `(ip, created_at DESC)`, `risk_score DESC`, `traffic_source`, `ad_placement (WHERE NOT NULL)`
- `analytics`: `(created_at DESC)`, `event_type`, `visitor_id`, `landing_type`, `(event_type, created_at DESC)`
- `admin_sessions`: `token`, `expires_at`

---

## Исправления, внесённые в этом аудите

| # | Файл | Проблема | Исправление |
|---|---|---|---|
| 1 | `scripts/INSTALL.sql` | CHECK constraint включал `'vault'` — удалённый лендинг | Убран `'vault'`, оставлены `knife`, `knife2`, `hrc` |
| 2 | `scripts/300_brawl_tables.sql` | `brawl_completion_screen` использовал `UUID PK` | Исправлен на `SERIAL PRIMARY KEY`, INSERT со значением `id=1` |
| 3 | `app/api/reviews/route.ts` | POST не сохранял `avatar` — всегда `'A'` | Принимает `avatar` из тела, fallback — первая буква `username` |
| 4 | `app/api/brawl-reviews/route.ts` | POST не сохранял `avatar` — всегда `'A'` | Аналогичное исправление |
| 5 | `app/api/admin/login/route.ts` | `secure: false` хардкодом — кука передавалась по HTTP в продакшне | `secure: process.env.NODE_ENV === 'production'` |
| 6 | `app/api/site-settings/route.ts` | Сообщение об ошибке CHECK упоминало `'vault'` | Обновлено на актуальный список |
| *(prev)* | `brawl/page.tsx` | `fetch` без `AbortController` → setState на размонтированном компоненте | Добавлен `AbortController` |
| *(prev)* | `brawl/page.tsx` | Прогресс-бар ненулевой с самого начала (`+0.4`) | Базовый сдвиг убран |
| *(prev)* | `brawl-pass/page.tsx` | Аналитика лендинга смешивалась с `/brawl` | Отдельный тип `'brawl-pass'` |
