-- 017_protection_log_grants.sql
--
-- Auto-detects the application role (the one DATABASE_URL connects with)
-- and grants it the privileges on protection_log that it already has on
-- site_settings. This avoids hard-coding role names — the previous version
-- guessed "myapp" and failed with ERROR: role "myapp" does not exist.
--
-- Strategy: site_settings already works for the app (it reads/writes there
-- on every page load), so whoever has INSERT on it is OUR app role. We copy
-- that role's grants onto protection_log + its sequence.
--
-- Run as superuser: sudo -u postgres psql myapp_db -f scripts/017_protection_log_grants.sql
-- Idempotent — safe to re-run.

DO $$
DECLARE
    app_role text;
BEGIN
    -- Find a non-PUBLIC, non-postgres grantee that can INSERT into site_settings.
    -- That's the role the application connects as.
    SELECT grantee INTO app_role
    FROM information_schema.table_privileges
    WHERE table_schema = 'public'
      AND table_name = 'site_settings'
      AND privilege_type = 'INSERT'
      AND grantee NOT IN ('postgres', 'PUBLIC')
    LIMIT 1;

    IF app_role IS NULL THEN
        RAISE EXCEPTION 'Could not auto-detect application role from site_settings grants. '
                        'Run: SELECT grantee FROM information_schema.table_privileges '
                        'WHERE table_name = ''site_settings'' AND grantee <> ''postgres''; '
                        'then edit this script to hard-code the role.';
    END IF;

    RAISE NOTICE 'Detected application role: %', app_role;

    -- Actual grants. EXECUTE because role name must be interpolated.
    EXECUTE format(
        'GRANT SELECT, INSERT, DELETE ON TABLE protection_log TO %I',
        app_role
    );
    EXECUTE format(
        'GRANT USAGE, SELECT ON SEQUENCE protection_log_id_seq TO %I',
        app_role
    );

    -- Default privileges: future tables/sequences created by postgres will
    -- automatically grant to the app role too, so we never hit this issue again.
    EXECUTE format(
        'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public '
        'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO %I',
        app_role
    );
    EXECUTE format(
        'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public '
        'GRANT USAGE, SELECT ON SEQUENCES TO %I',
        app_role
    );

    RAISE NOTICE 'Grants applied successfully to role %', app_role;
END $$;
