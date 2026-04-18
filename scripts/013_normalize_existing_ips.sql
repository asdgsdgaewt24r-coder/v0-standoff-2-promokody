-- Strip `::ffff:` and `::ffff:0:` prefixes from previously-stored
-- IPv4-mapped IPv6 addresses so blacklist lookups start matching again.
-- Safe to run multiple times (idempotent).

-- Helper: produce the normalized form of any ip_address, or NULL if not a
-- recognized IPv4-mapped form. Only strips when the tail looks like a plain IPv4.
-- (Inline SQL instead of a function so no new objects are created.)

-- ===== ip_blacklist =====
-- 1) Delete mapped rows whose plain counterpart ALREADY exists (prevents unique collision).
DELETE FROM ip_blacklist a
WHERE (LOWER(a.ip_address) LIKE '::ffff:%' OR LOWER(a.ip_address) LIKE '::ffff:0:%')
  AND EXISTS (
    SELECT 1 FROM ip_blacklist b
    WHERE b.ip_address = CASE
      WHEN LOWER(a.ip_address) LIKE '::ffff:0:%' THEN SUBSTRING(LOWER(a.ip_address) FROM 10)
      ELSE SUBSTRING(LOWER(a.ip_address) FROM 8)
    END
  );

-- 2) Rewrite remaining rows in place, but only when the tail is a valid IPv4.
UPDATE ip_blacklist
SET ip_address = SUBSTRING(LOWER(ip_address) FROM 10)
WHERE LOWER(ip_address) LIKE '::ffff:0:%'
  AND SUBSTRING(LOWER(ip_address) FROM 10) ~ '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$';

UPDATE ip_blacklist
SET ip_address = SUBSTRING(LOWER(ip_address) FROM 8)
WHERE LOWER(ip_address) LIKE '::ffff:%'
  AND LOWER(ip_address) NOT LIKE '::ffff:0:%'
  AND SUBSTRING(LOWER(ip_address) FROM 8) ~ '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$';

-- ===== analytics (no unique key, just strip) =====
UPDATE analytics
SET ip_address = SUBSTRING(LOWER(ip_address) FROM 10)
WHERE LOWER(ip_address) LIKE '::ffff:0:%'
  AND SUBSTRING(LOWER(ip_address) FROM 10) ~ '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$';

UPDATE analytics
SET ip_address = SUBSTRING(LOWER(ip_address) FROM 8)
WHERE LOWER(ip_address) LIKE '::ffff:%'
  AND LOWER(ip_address) NOT LIKE '::ffff:0:%'
  AND SUBSTRING(LOWER(ip_address) FROM 8) ~ '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$';
