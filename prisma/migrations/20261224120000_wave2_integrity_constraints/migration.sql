-- Wave 2A (F5): Align ADR-0008 (Tournament.ct RESTRICT) and enforce physical partial unique indexes.
-- Note: Before deploying to production, verify no duplicate Player.cpfHash, active GuardianLink,
-- or active Membership (ctId IS NULL) rows exist.

ALTER TABLE "tournaments" DROP CONSTRAINT IF EXISTS "tournaments_ctId_fkey";
ALTER TABLE "tournaments"
  ADD CONSTRAINT "tournaments_ctId_fkey"
  FOREIGN KEY ("ctId") REFERENCES "training_centers"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

DROP INDEX IF EXISTS "Player_cpfHash_idx";
CREATE UNIQUE INDEX IF NOT EXISTS "Player_cpfHash_unique_idx"
  ON "Player"("cpfHash")
  WHERE "cpfHash" IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "guardian_links_one_active_per_player_idx"
  ON "guardian_links"("playerId")
  WHERE "status" = 'ACTIVE';

DROP INDEX IF EXISTS "unique_coach_avulso";
CREATE UNIQUE INDEX IF NOT EXISTS "memberships_unique_active_null_ct_idx"
  ON "memberships"("userId", "kind")
  WHERE "ctId" IS NULL AND "status" = 'ACTIVE';
