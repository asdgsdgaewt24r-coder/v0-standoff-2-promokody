-- Periodic cleanup script — run daily via cron
-- Deletes expired sessions and old data to keep DB lean

-- Delete expired admin sessions
DELETE FROM admin_sessions WHERE expires_at < NOW();

-- Delete old login attempts (older than 7 days)
DELETE FROM admin_login_attempts WHERE attempted_at < NOW() - INTERVAL '7 days';

-- Delete analytics events older than 90 days
DELETE FROM analytics WHERE created_at < NOW() - INTERVAL '90 days';

-- Delete push notifications history older than 180 days
DELETE FROM push_notifications WHERE created_at < NOW() - INTERVAL '180 days';

-- Reclaim space and update stats
VACUUM ANALYZE analytics;
VACUUM ANALYZE admin_sessions;
VACUUM ANALYZE admin_login_attempts;
VACUUM ANALYZE push_notifications;
