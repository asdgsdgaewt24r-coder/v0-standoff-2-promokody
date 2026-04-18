-- Optimization pass #1 (safe, re-runnable, no data changes).
-- All indexes use IF NOT EXISTS so this can be re-run without error.

-- ============================================================
-- analytics — composite index for the "Recent visitors" query.
-- ============================================================
-- The admin page groups analytics by ip_address, filtering by created_at
-- over the last 7 days. A single-column index on created_at works but
-- forces a sort-merge or hash on ip_address after the range scan.
-- A composite (ip_address, created_at DESC) partial index lets Postgres
-- do a direct index-only scan for the aggregation.
CREATE INDEX IF NOT EXISTS idx_analytics_ip_created
  ON analytics (ip_address, created_at DESC)
  WHERE ip_address IS NOT NULL;

-- BRIN is ~1000x smaller than B-tree for time-series columns where values
-- arrive in order. Helps when analytics grows to millions of rows.
-- B-tree idx_analytics_created_at still exists for small ranges and ORDER BY.
CREATE INDEX IF NOT EXISTS idx_analytics_created_brin
  ON analytics USING BRIN (created_at);

-- ============================================================
-- datacenter_ranges — partial index on enabled=true.
-- ============================================================
-- Replaces the full-column index idx_datacenter_ranges_enabled.
-- Only enabled rows are ever loaded by lib/datacenter-cache, so indexing
-- the disabled rows wastes space.
CREATE INDEX IF NOT EXISTS idx_datacenter_ranges_enabled_only
  ON datacenter_ranges (id)
  WHERE enabled = TRUE;
DROP INDEX IF EXISTS idx_datacenter_ranges_enabled;

-- ============================================================
-- ip_blacklist — already has UNIQUE on ip_address + explicit idx.
-- Both indexes are identical; drop the redundant one.
-- ============================================================
DROP INDEX IF EXISTS idx_ip_blacklist_ip;
-- (UNIQUE constraint keeps a unique index automatically.)

-- ============================================================
-- Refresh planner statistics so new indexes are used immediately.
-- ============================================================
ANALYZE analytics;
ANALYZE datacenter_ranges;
ANALYZE ip_blacklist;
ANALYZE site_settings;
