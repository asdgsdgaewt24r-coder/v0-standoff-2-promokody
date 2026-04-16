# Миграция с Supabase на свой PostgreSQL сервер

## Шаг 1 — Установить PostgreSQL на сервере (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Шаг 2 — Создать базу данных и пользователя

```bash
sudo -u postgres psql

# Внутри psql:
CREATE USER myapp WITH PASSWORD 'your_strong_password';
CREATE DATABASE myapp_db OWNER myapp;
GRANT ALL PRIVILEGES ON DATABASE myapp_db TO myapp;
\q
```

## Шаг 3 — Экспортировать данные из Supabase

Узнай строку подключения в Supabase Dashboard → Project Settings → Database → Connection string.

```bash
# Экспорт только данных (без системных таблиц Supabase)
pg_dump \
  "postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres" \
  --data-only \
  --table=analytics \
  --table=push_subscriptions \
  --table=push_notifications \
  --table=admin_users \
  --table=admin_sessions \
  --table=admin_login_attempts \
  --table=site_settings \
  --table=sub_tasks \
  --table=sub_completion_screen \
  --table=reviews \
  --table=short_links \
  -f supabase_export.sql
```

## Шаг 4 — Создать схему таблиц на своём сервере

```bash
psql -U myapp -d myapp_db -f scripts/create_schema.sql
```

(Файл create_schema.sql находится ниже)

## Шаг 5 — Импортировать данные

```bash
psql -U myapp -d myapp_db -f supabase_export.sql
```

## Шаг 6 — Настроить переменные окружения в Vercel

Замени старые переменные на новую строку подключения:

```
DATABASE_URL=postgresql://myapp:your_strong_password@YOUR_SERVER_IP:5432/myapp_db
DATABASE_SSL=false
```

Удали старые:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY

## Шаг 7 — Открыть порт PostgreSQL (если Vercel → твой сервер)

```bash
sudo ufw allow 5432/tcp
```

Или ограничить только для Vercel IP (рекомендуется):
```bash
# Узнай IP Vercel через: https://vercel.com/docs/edge-network/regions
sudo ufw allow from VERCEL_IP to any port 5432
```

---

## create_schema.sql

```sql
-- Аналитика
CREATE TABLE IF NOT EXISTS analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  country TEXT,
  city TEXT,
  referrer TEXT,
  page_url TEXT,
  session_id TEXT,
  landing_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Push подписки
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  endpoint TEXT UNIQUE NOT NULL,
  auth TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- История push уведомлений
CREATE TABLE IF NOT EXISTS push_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  image_url TEXT,
  action_url TEXT,
  btn1_label TEXT,
  btn1_url TEXT,
  btn2_label TEXT,
  btn2_url TEXT,
  recipient_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'sent',
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Администраторы
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Сессии администраторов
CREATE TABLE IF NOT EXISTS admin_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES admin_users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Попытки входа
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  success BOOLEAN DEFAULT FALSE,
  ip_address TEXT,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Настройки сайта
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  redirect_url TEXT DEFAULT 'https://t.me/standoff2codes',
  active_landing TEXT DEFAULT 'promo',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
INSERT INTO site_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- Задания страницы /sub
CREATE TABLE IF NOT EXISTS sub_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  position INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  image_url TEXT,
  button_text TEXT DEFAULT 'Выполнить',
  button_url TEXT DEFAULT '',
  button_color TEXT DEFAULT '#ff6b35',
  badge_text TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  timer_enabled BOOLEAN DEFAULT FALSE,
  timer_seconds INTEGER DEFAULT 15,
  is_push_task BOOLEAN DEFAULT FALSE,
  is_verify_task BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Финальный экран /sub
CREATE TABLE IF NOT EXISTS sub_completion_screen (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT DEFAULT 'Все задания выполнены!',
  subtitle TEXT DEFAULT '',
  button_text TEXT DEFAULT 'Перейти в Telegram',
  button_url TEXT DEFAULT 'https://t.me/standoff2codes',
  button_color TEXT DEFAULT '#ff6b35',
  footer_text TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
INSERT INTO sub_completion_screen (id) VALUES (gen_random_uuid()) ON CONFLICT DO NOTHING;

-- Отзывы
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  avatar TEXT DEFAULT '',
  rating INTEGER DEFAULT 5,
  text TEXT NOT NULL,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Короткие ссылки
CREATE TABLE IF NOT EXISTS short_links (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  target_url TEXT NOT NULL,
  label TEXT DEFAULT '',
  clicks INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```
