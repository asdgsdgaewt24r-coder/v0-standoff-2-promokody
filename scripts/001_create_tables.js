import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
})

const sql = `
-- Site settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY DEFAULT 1,
  redirect_url TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  active_landing TEXT NOT NULL DEFAULT 'promo',
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO site_settings (id, redirect_url, active_landing)
VALUES (1, 'https://t.me/standoff2codes', 'promo')
ON CONFLICT DO NOTHING;

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('visit', 'click')),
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

CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id ON analytics(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics(created_at);

-- Push subscriptions table
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Push notifications history table
CREATE TABLE IF NOT EXISTS push_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  icon TEXT,
  badge TEXT,
  image_url TEXT,
  action_url TEXT,
  btn1_label TEXT,
  btn2_label TEXT,
  tag TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  recipient_count INT DEFAULT 0,
  status TEXT DEFAULT 'sent'
);

-- Sub tasks table
CREATE TABLE IF NOT EXISTS sub_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  button_text TEXT NOT NULL DEFAULT 'Выполнить',
  button_url TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  button_color TEXT NOT NULL DEFAULT '#ff6b35',
  badge_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  position INT NOT NULL DEFAULT 1,
  timer_enabled BOOLEAN NOT NULL DEFAULT false,
  timer_seconds INT NOT NULL DEFAULT 15,
  is_push_task BOOLEAN NOT NULL DEFAULT false,
  is_verify_task BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  text TEXT NOT NULL,
  rating INT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sub completion screen table
CREATE TABLE IF NOT EXISTS sub_completion_screen (
  id INT PRIMARY KEY DEFAULT 1,
  title TEXT NOT NULL DEFAULT 'Задания выполнены!',
  subtitle TEXT NOT NULL DEFAULT 'Спасибо за участие',
  button_text TEXT NOT NULL DEFAULT 'Перейти в канал',
  button_url TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  button_color TEXT NOT NULL DEFAULT '#ff6b35',
  footer_text TEXT,
  image_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO sub_completion_screen (id, title, subtitle, button_text, button_url, button_color)
VALUES (1, 'Задания выполнены!', 'Спасибо за участие', 'Перейти в канал', 'https://t.me/standoff2codes', '#ff6b35')
ON CONFLICT DO NOTHING;

-- Short links table
CREATE TABLE IF NOT EXISTS short_links (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  target_url TEXT NOT NULL,
  label TEXT,
  clicks INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin sessions table
CREATE TABLE IF NOT EXISTS admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);

-- Admin login attempts table
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT,
  ip_address TEXT,
  success BOOLEAN NOT NULL DEFAULT false,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);
`

async function migrate() {
  const client = await pool.connect()
  try {
    await client.query(sql)
    console.log('Migration executed successfully — all tables created.')
  } catch (err) {
    console.error('Migration error:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
