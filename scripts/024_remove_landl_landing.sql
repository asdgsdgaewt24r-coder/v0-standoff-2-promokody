-- Migration 024: remove 'landl' from the active_landing CHECK constraint.
-- The landl landing page has been deleted. If the current active_landing
-- is 'landl', reset it to 'hrc' to avoid serving a broken page.
BEGIN;

-- Reset active landing if it was pointing to the deleted landl page
UPDATE public.site_settings
SET active_landing = 'hrc'
WHERE id = 1 AND active_landing = 'landl';

-- Drop the old CHECK constraint (name may vary — drop all that reference active_landing)
DO $drop$
DECLARE
  conname_ TEXT;
BEGIN
  FOR conname_ IN
    SELECT conname
      FROM pg_constraint
     WHERE conrelid = 'public.site_settings'::regclass
       AND pg_get_constraintdef(oid) ILIKE '%active_landing%'
  LOOP
    EXECUTE format('ALTER TABLE public.site_settings DROP CONSTRAINT %I', conname_);
  END LOOP;
END
$drop$;

-- Add updated CHECK without 'landl'
ALTER TABLE public.site_settings
  ADD CONSTRAINT site_settings_active_landing_check
  CHECK (active_landing IN (
    'promo', 'knife', 'knife2', 'knife111', 'promocodes', 'gamelend1', 'onewin', 'hrc'
  ));

COMMIT;
