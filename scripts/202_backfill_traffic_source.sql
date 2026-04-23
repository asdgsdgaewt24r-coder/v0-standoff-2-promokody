-- 202_backfill_traffic_source.sql
--
-- Recomputes traffic_source + referrer_host for rows that were
-- inserted BEFORE 201 was deployed (or before the app was rebuilt).
-- Safe to run multiple times — only touches rows where the columns
-- are still NULL, so no double work on fresh installs.
--
-- Mirrors the logic in /lib/traffic-source.ts. Keep in sync if you
-- add new categories there.

-- 1. If yclid is present anywhere on the row, it is a paid Yandex click.
UPDATE public.visitor_logs
SET traffic_source = 'yandex_direct'
WHERE traffic_source IS NULL
  AND (COALESCE(original_yclid, yclid) IS NOT NULL);

-- 2. gclid -> Google Ads.
UPDATE public.visitor_logs
SET traffic_source = 'google_ads'
WHERE traffic_source IS NULL
  AND (COALESCE(original_gclid, gclid) IS NOT NULL);

-- 3. UTM-tagged traffic.
UPDATE public.visitor_logs
SET traffic_source = CASE
  WHEN LOWER(COALESCE(original_utm_medium, utm_medium, '')) ~ 'cpc|cpm|ads|paid'
       AND LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('yandex','yandex_direct','direct')
    THEN 'yandex_direct'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('yandex','yandex_direct','direct')
    THEN 'yandex_organic'
  WHEN LOWER(COALESCE(original_utm_medium, utm_medium, '')) ~ 'cpc|cpm|ads|paid'
       AND LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('google','google_ads','adwords')
    THEN 'google_ads'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('google','google_ads','adwords')
    THEN 'google_organic'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('vk','vkontakte','vk_ads')
       AND LOWER(COALESCE(original_utm_medium, utm_medium, '')) ~ 'cpc|cpm|ads|paid'
    THEN 'vk_ads'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('vk','vkontakte','vk_ads')
    THEN 'vk_organic'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('telegram','tg')     THEN 'telegram'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('facebook','fb')     THEN 'facebook'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('instagram','ig')    THEN 'instagram'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) = 'tiktok'               THEN 'tiktok'
  WHEN LOWER(COALESCE(original_utm_source, utm_source, '')) IN ('youtube','yt')      THEN 'youtube'
  WHEN LOWER(COALESCE(original_utm_medium, utm_medium, '')) = 'email'                THEN 'email'
  ELSE NULL
END
WHERE traffic_source IS NULL
  AND (COALESCE(original_utm_source, utm_source) IS NOT NULL
       OR COALESCE(original_utm_medium, utm_medium) IS NOT NULL);

-- 4. Extract referrer_host from original_referrer / referrer where missing.
UPDATE public.visitor_logs
SET referrer_host = NULLIF(
  LOWER(regexp_replace(
    regexp_replace(COALESCE(original_referrer, referrer, ''), '^https?://', ''),
    '/.*$', ''
  )), '')
WHERE referrer_host IS NULL
  AND COALESCE(original_referrer, referrer) IS NOT NULL;

-- Also strip the leading "www." so filter matching is stable.
UPDATE public.visitor_logs
SET referrer_host = regexp_replace(referrer_host, '^www\.', '')
WHERE referrer_host LIKE 'www.%';

-- 5. Referrer-host based classification (for rows without UTM/yclid).
UPDATE public.visitor_logs
SET traffic_source = CASE
  WHEN referrer_host ~ '(^|\.)yandex\.(ru|com|by|kz|ua|uz|tm)$' AND referrer_host LIKE 'an.yandex%'
                                                          THEN 'yandex_direct'
  WHEN referrer_host ~ '(^|\.)yandex\.(ru|com|by|kz|ua|uz|tm)$' THEN 'yandex_organic'
  WHEN referrer_host = 'ya.ru' OR referrer_host LIKE '%.ya.ru' THEN 'yandex_organic'
  WHEN referrer_host ~ '(^|\.)google\.[a-z.]+$' AND referrer_host LIKE 'googleads%'
                                                          THEN 'google_ads'
  WHEN referrer_host ~ '(^|\.)google\.[a-z.]+$'            THEN 'google_organic'
  WHEN referrer_host = 'googlesyndication.com' OR referrer_host LIKE '%.googlesyndication.com'
                                                          THEN 'google_ads'
  WHEN referrer_host = 'vk.com' OR referrer_host LIKE '%.vk.com' OR referrer_host = 'vk.ru' OR referrer_host = 'vk.cc'
                                                          THEN 'vk_organic'
  WHEN referrer_host = 't.me' OR referrer_host = 'telegram.me' OR referrer_host = 'telegram.org'
                                                          THEN 'telegram'
  WHEN referrer_host = 'facebook.com' OR referrer_host LIKE '%.facebook.com' OR referrer_host = 'fb.com'
                                                          THEN 'facebook'
  WHEN referrer_host = 'instagram.com' OR referrer_host LIKE '%.instagram.com'
                                                          THEN 'instagram'
  WHEN referrer_host = 'tiktok.com' OR referrer_host LIKE '%.tiktok.com'
                                                          THEN 'tiktok'
  WHEN referrer_host = 'youtube.com' OR referrer_host LIKE '%.youtube.com' OR referrer_host = 'youtu.be'
                                                          THEN 'youtube'
  WHEN referrer_host = 'x.com' OR referrer_host = 'twitter.com' OR referrer_host LIKE '%.twitter.com'
                                                          THEN 'twitter'
  WHEN referrer_host = 'reddit.com' OR referrer_host LIKE '%.reddit.com' THEN 'reddit'
  ELSE 'referral'
END
WHERE traffic_source IS NULL
  AND referrer_host IS NOT NULL;

-- 6. Everything still NULL = no referrer, no UTM, no click ID = direct.
UPDATE public.visitor_logs
SET traffic_source = 'direct'
WHERE traffic_source IS NULL;
