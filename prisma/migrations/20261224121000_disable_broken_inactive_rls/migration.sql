-- Wave 2A (F6): Hybrid RLS Strategy Phase 1.
-- Drops broken/inactive native RLS policies (42P17 recursion on memberships,
-- playerId = current_user_id mismatch on guardian_links/consent_records,
-- and USING (true) on Player) and disables RLS across the 19 historical tables
-- until Phase 2 re-enables FORCE ROW LEVEL SECURITY + AS RESTRICTIVE with
-- transactional set_config(..., true) on the minors/multi-tenant core.

DO $$
DECLARE
  pol RECORD;
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'users',
    'Player',
    'Match',
    'PointLog',
    'match_annotation_sessions',
    'annotation_endorsements',
    'match_score_edits',
    'match_comments',
    'training_centers',
    'player_cts',
    'memberships',
    'guardian_links',
    'consent_records',
    'athlete_claims',
    'link_invites',
    'password_reset_requests',
    'audit_logs',
    'clubs',
    'tournaments'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF EXISTS (
      SELECT 1 FROM pg_tables
      WHERE schemaname = 'public' AND tablename = tbl
    ) THEN
      FOR pol IN
        SELECT policyname FROM pg_policies
        WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, 'public', tbl);
      END LOOP;
      EXECUTE format('ALTER TABLE %I.%I DISABLE ROW LEVEL SECURITY', 'public', tbl);
    END IF;
  END LOOP;
END $$;
