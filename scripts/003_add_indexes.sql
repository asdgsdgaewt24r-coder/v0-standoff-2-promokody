-- Performance indexes for frequently queried columns
-- Safe to run multiple times (uses IF NOT EXISTS)

-- Analytics: filtered/sorted by date, event type, visitor, landing
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id ON analytics(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_landing_type ON analytics(landing_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics(session_id);
-- Composite for common admin dashboard queries
CREATE INDEX IF NOT EXISTS idx_analytics_event_created ON analytics(event_type, created_at DESC);

-- Push subscriptions: lookup by endpoint (used during cleanup of dead subs)
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_endpoint ON push_subscriptions(endpoint);

-- Push notifications history: sorted by date in admin
CREATE INDEX IF NOT EXISTS idx_push_notifications_created_at ON push_notifications(created_at DESC);

-- Sub-tasks: ordered by position, filtered by is_active on public page
CREATE INDEX IF NOT EXISTS idx_sub_tasks_position ON sub_tasks(position);
CREATE INDEX IF NOT EXISTS idx_sub_tasks_active_position ON sub_tasks(is_active, position) WHERE is_active = true;

-- Reviews: sorted by date
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);

-- Admin sessions: token lookup on every authenticated request
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);

-- Admin login attempts: rate limiting lookups
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip ON admin_login_attempts(ip_address, attempted_at DESC);

-- Short links: slug is the primary lookup
CREATE INDEX IF NOT EXISTS idx_short_links_slug ON short_links(slug);

-- Update query planner statistics
ANALYZE;
