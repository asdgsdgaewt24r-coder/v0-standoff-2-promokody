-- Adds a toggle that sends every desktop visitor (Windows/macOS/Linux PC)
-- to the landl decoy landing. Intended for mobile-first niches (games,
-- dating, food delivery) where 95%+ of legitimate traffic is mobile and
-- anyone hitting the site from a desktop is likely a moderator, scraper,
-- or competitor doing recon.
--
-- Defaults to FALSE so an accidental deploy doesn't nuke the 1-5% of
-- real desktop users on existing domains. The admin opts in explicitly
-- from the Security panel.
--
-- Idempotent — safe to re-run.

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS desktop_blocking_enabled BOOLEAN DEFAULT FALSE NOT NULL;
