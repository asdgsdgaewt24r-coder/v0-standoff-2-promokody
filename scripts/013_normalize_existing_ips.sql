-- Retroactively strip `::ffff:` prefix from previously-stored IPv4-mapped IPv6
-- addresses so blacklist lookups start matching again. Also normalizes
-- analytics so admin sees the same form everywhere.

-- ip_blacklist: merge duplicates (plain IPv4 keeps priority) then strip prefix.
-- Delete mapped rows whose plain counterpart already exists.
DELETE FROM ip_blacklist a
WHERE a.ip_address LIKE '::ffff:%'
  AND EXISTS (
    SELECT 1 FROM ip_blacklist b
    WHERE b.ip_address = REPLACE(LOWER(a.ip_address), '::ffff:', '')
  );

-- Rewrite the rest in place.
UPDATE ip_blacklist
SET ip_address = REPLACE(LOWER(ip_address), '::ffff:', '')
WHERE ip_address LIKE '::ffff:%';

-- Analytics: just strip, duplicates are fine since it's not unique.
UPDATE analytics
SET ip_address = REPLACE(LOWER(ip_address), '::ffff:', '')
WHERE ip_address LIKE '::ffff:%';
