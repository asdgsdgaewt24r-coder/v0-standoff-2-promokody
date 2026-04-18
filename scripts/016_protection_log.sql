-- Protection log: one row per blocked visitor.
-- Captures enough data to forensically identify bots, competitors, and
-- moderators — and to validate the defence layers are firing correctly.
--
-- INSERT is done fire-and-forget from the hot path, so failures here
-- must never cascade. Rows are purged automatically (see GET endpoint)
-- to keep the table bounded.

CREATE TABLE IF NOT EXISTS protection_log (
  id             BIGSERIAL PRIMARY KEY,
  blocked_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address     TEXT,
  -- One of: 'ad_bot' | 'desktop' | 'datacenter' | 'blacklist'
  reason         TEXT NOT NULL,
  -- Free-form detail: regex that matched, CIDR range, admin's ban comment, etc.
  reason_detail  TEXT,
  user_agent     TEXT,
  referer        TEXT,
  accept_language TEXT,
  country        TEXT,
  city           TEXT,
  path           TEXT
);

-- Order-by-recent-first is the default view, so index DESC.
CREATE INDEX IF NOT EXISTS idx_protection_log_blocked_at
  ON protection_log (blocked_at DESC);

-- Filtering by reason in the admin UI ("show me only datacenter matches")
CREATE INDEX IF NOT EXISTS idx_protection_log_reason
  ON protection_log (reason);

-- Looking up a specific IP across all reasons (e.g. when deciding whether to ban)
CREATE INDEX IF NOT EXISTS idx_protection_log_ip
  ON protection_log (ip_address);

COMMENT ON TABLE protection_log IS
  'Append-only log of every request blocked by the protection layers. '
  'Written fire-and-forget; safe to truncate.';
