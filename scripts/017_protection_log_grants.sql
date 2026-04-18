-- Migration 017: grant INSERT/SELECT/DELETE + USAGE on the protection_log
-- sequence to the application DB role.
--
-- Why this is a separate migration: 016 created the table as `postgres`
-- superuser, which left the SERIAL sequence `protection_log_id_seq`
-- owned by postgres. The Node.js pool connects as `myapp` (a
-- non-superuser) and — while it had INSERT on the table — it lacked
-- USAGE on the sequence, so nextval() failed with
--   "permission denied for sequence protection_log_id_seq"
-- and every logBlock() INSERT silently died. Same problem would hit
-- any future SERIAL/IDENTITY column in this project.
--
-- This migration is idempotent: running GRANT twice is a no-op.

GRANT SELECT, INSERT, DELETE ON TABLE protection_log TO myapp;
GRANT USAGE, SELECT ON SEQUENCE protection_log_id_seq TO myapp;

-- Defensive: also fix any future tables created by the admin as postgres.
-- Re-runs on every future migration are cheap and keep new objects usable
-- by the app role without manual intervention.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO myapp;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO myapp;
