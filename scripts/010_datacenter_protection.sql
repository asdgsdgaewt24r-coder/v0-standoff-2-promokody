-- Datacenter / bot protection managed via admin panel
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS datacenter_protection_enabled BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS datacenter_ranges (
  id SERIAL PRIMARY KEY,
  cidr TEXT NOT NULL UNIQUE,
  provider TEXT NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  hit_count BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_datacenter_ranges_provider ON datacenter_ranges(provider);
CREATE INDEX IF NOT EXISTS idx_datacenter_ranges_enabled ON datacenter_ranges(enabled);

-- Seed default ranges (ON CONFLICT DO NOTHING means re-running is safe)
INSERT INTO datacenter_ranges (cidr, provider) VALUES
  -- Yandex Cloud (hosting — arendators)
  ('51.250.0.0/16', 'Yandex Cloud'),
  ('62.84.112.0/20', 'Yandex Cloud'),
  ('84.201.128.0/17', 'Yandex Cloud'),
  ('158.160.0.0/16', 'Yandex Cloud'),
  ('178.154.128.0/17', 'Yandex Cloud'),
  -- Yandex Search & services
  ('5.45.192.0/18', 'Yandex Search'),
  ('5.255.192.0/18', 'Yandex Search'),
  ('37.9.64.0/18', 'Yandex Search'),
  ('37.140.128.0/18', 'Yandex Search'),
  ('77.88.0.0/18', 'Yandex Search'),
  ('84.252.160.0/19', 'Yandex Search'),
  ('87.250.224.0/19', 'Yandex Search'),
  ('93.158.128.0/18', 'Yandex Search'),
  ('95.108.128.0/17', 'Yandex Search'),
  ('100.43.64.0/19', 'Yandex Search'),
  ('141.8.128.0/18', 'Yandex Search'),
  ('199.36.240.0/22', 'Yandex Search'),
  ('213.180.192.0/19', 'Yandex Search'),
  -- AWS
  ('3.0.0.0/9', 'AWS'),
  ('13.32.0.0/15', 'AWS'),
  ('13.56.0.0/16', 'AWS'),
  ('18.128.0.0/9', 'AWS'),
  ('34.192.0.0/10', 'AWS'),
  ('35.71.64.0/18', 'AWS'),
  ('44.192.0.0/10', 'AWS'),
  ('52.0.0.0/11', 'AWS'),
  ('54.144.0.0/12', 'AWS'),
  ('54.160.0.0/12', 'AWS'),
  ('54.224.0.0/12', 'AWS'),
  -- Google Cloud
  ('34.64.0.0/10', 'Google Cloud'),
  ('35.184.0.0/13', 'Google Cloud'),
  ('35.192.0.0/14', 'Google Cloud'),
  ('35.196.0.0/15', 'Google Cloud'),
  ('35.198.0.0/16', 'Google Cloud'),
  ('35.199.0.0/17', 'Google Cloud'),
  ('35.200.0.0/13', 'Google Cloud'),
  ('35.208.0.0/12', 'Google Cloud'),
  ('35.224.0.0/12', 'Google Cloud'),
  ('35.240.0.0/13', 'Google Cloud'),
  -- DigitalOcean
  ('45.55.0.0/16', 'DigitalOcean'),
  ('104.131.0.0/16', 'DigitalOcean'),
  ('104.236.0.0/16', 'DigitalOcean'),
  ('138.68.0.0/16', 'DigitalOcean'),
  ('138.197.0.0/16', 'DigitalOcean'),
  ('139.59.0.0/16', 'DigitalOcean'),
  ('157.230.0.0/16', 'DigitalOcean'),
  ('159.89.0.0/16', 'DigitalOcean'),
  ('165.22.0.0/16', 'DigitalOcean'),
  ('167.71.0.0/16', 'DigitalOcean'),
  ('167.99.0.0/16', 'DigitalOcean'),
  ('178.62.0.0/16', 'DigitalOcean'),
  ('188.166.0.0/16', 'DigitalOcean'),
  ('206.189.0.0/16', 'DigitalOcean'),
  -- Hetzner
  ('5.9.0.0/16', 'Hetzner'),
  ('46.4.0.0/16', 'Hetzner'),
  ('78.46.0.0/15', 'Hetzner'),
  ('88.198.0.0/16', 'Hetzner'),
  ('94.130.0.0/16', 'Hetzner'),
  ('116.202.0.0/15', 'Hetzner'),
  ('136.243.0.0/16', 'Hetzner'),
  ('144.76.0.0/16', 'Hetzner'),
  ('148.251.0.0/16', 'Hetzner'),
  ('159.69.0.0/16', 'Hetzner'),
  ('159.100.0.0/16', 'Hetzner'),
  ('167.235.0.0/16', 'Hetzner'),
  ('176.9.0.0/16', 'Hetzner'),
  ('176.198.64.0/18', 'Hetzner'),
  ('178.63.0.0/16', 'Hetzner'),
  ('188.40.0.0/16', 'Hetzner'),
  ('213.133.96.0/19', 'Hetzner'),
  -- Microsoft Azure
  ('13.64.0.0/11', 'Azure'),
  ('20.0.0.0/11', 'Azure'),
  ('40.64.0.0/10', 'Azure'),
  ('52.96.0.0/12', 'Azure'),
  ('104.40.0.0/13', 'Azure'),
  -- Russian clouds
  ('5.23.48.0/20', 'Selectel'),
  ('80.87.192.0/20', 'Selectel'),
  ('85.119.144.0/20', 'Selectel'),
  ('188.93.16.0/20', 'Selectel'),
  ('194.87.232.0/21', 'Selectel')
ON CONFLICT (cidr) DO NOTHING;
