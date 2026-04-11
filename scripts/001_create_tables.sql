-- Create site_settings table
CREATE TABLE IF NOT EXISTS public.site_settings (
  id BIGINT PRIMARY KEY DEFAULT 1,
  redirect_url TEXT NOT NULL DEFAULT 'https://t.me/standoff2codes',
  CONSTRAINT single_row CHECK (id = 1)
);

-- Create analytics table
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('visit', 'click')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id ON public.analytics(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics(created_at);

-- Create push_subscriptions table
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create push_notifications table
CREATE TABLE IF NOT EXISTS public.push_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  icon TEXT,
  badge TEXT,
  image TEXT,
  tag TEXT,
  url TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  recipient_count BIGINT DEFAULT 0
);

-- Create notification_delivery table
CREATE TABLE IF NOT EXISTS public.notification_delivery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES public.push_notifications(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES public.push_subscriptions(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('delivered', 'failed')),
  delivered_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notification_delivery_notification_id ON public.notification_delivery(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_delivery_subscription_id ON public.notification_delivery(subscription_id);

-- Enable Row Level Security
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_delivery ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for public access
CREATE POLICY "Allow public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Allow public insert analytics" ON public.analytics FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read analytics" ON public.analytics FOR SELECT USING (true);
CREATE POLICY "Allow public insert push_subscriptions" ON public.push_subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete push_subscriptions" ON public.push_subscriptions FOR DELETE USING (true);
CREATE POLICY "Allow public read push_subscriptions" ON public.push_subscriptions FOR SELECT USING (true);
CREATE POLICY "Allow public read push_notifications" ON public.push_notifications FOR SELECT USING (true);
CREATE POLICY "Allow public insert push_notifications" ON public.push_notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read notification_delivery" ON public.notification_delivery FOR SELECT USING (true);
CREATE POLICY "Allow public insert notification_delivery" ON public.notification_delivery FOR INSERT WITH CHECK (true);

-- Insert default settings
INSERT INTO public.site_settings (id, redirect_url) 
VALUES (1, 'https://t.me/standoff2codes')
ON CONFLICT (id) DO NOTHING;
