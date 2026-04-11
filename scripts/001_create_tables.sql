-- Site settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY DEFAULT 1,
  redirect_url TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  CONSTRAINT single_row CHECK (id = 1)
);

-- Insert default settings
INSERT INTO site_settings (id, redirect_url) 
VALUES (1, 'https://t.me/standoff2codes')
ON CONFLICT (id) DO NOTHING;

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('visit', 'click')),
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
  image TEXT,
  tag TEXT,
  url TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  recipient_count INT DEFAULT 0
);

-- Notification delivery status table
CREATE TABLE IF NOT EXISTS notification_delivery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES push_notifications(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES push_subscriptions(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('delivered', 'failed')),
  delivered_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notification_delivery_notification_id ON notification_delivery(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_delivery_subscription_id ON notification_delivery(subscription_id);

-- Disable RLS for these tables since they're public data / admin-only
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_delivery ENABLE ROW LEVEL SECURITY;

-- Create policies to allow public access (since no auth required for this app)
CREATE POLICY "Allow public read site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Allow public insert analytics" ON analytics FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read analytics" ON analytics FOR SELECT USING (true);
CREATE POLICY "Allow public insert push_subscriptions" ON push_subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete push_subscriptions" ON push_subscriptions FOR DELETE USING (true);
CREATE POLICY "Allow public read push_subscriptions" ON push_subscriptions FOR SELECT USING (true);
CREATE POLICY "Allow public read push_notifications" ON push_notifications FOR SELECT USING (true);
CREATE POLICY "Allow public insert push_notifications" ON push_notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read notification_delivery" ON notification_delivery FOR SELECT USING (true);
CREATE POLICY "Allow public insert notification_delivery" ON notification_delivery FOR INSERT WITH CHECK (true);
