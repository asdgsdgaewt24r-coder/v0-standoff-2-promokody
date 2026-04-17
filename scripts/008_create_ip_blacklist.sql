-- IP blacklist for competitor protection
-- Visitors whose IP is in this table will see the "landl" landing on / regardless of active_landing

CREATE TABLE IF NOT EXISTS ip_blacklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT UNIQUE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ip_blacklist_ip ON ip_blacklist(ip_address);

-- Store visitor IP in analytics so admin can see recent IPs and ban them
ALTER TABLE analytics ADD COLUMN IF NOT EXISTS ip_address TEXT;
CREATE INDEX IF NOT EXISTS idx_analytics_ip_address ON analytics(ip_address) WHERE ip_address IS NOT NULL;
