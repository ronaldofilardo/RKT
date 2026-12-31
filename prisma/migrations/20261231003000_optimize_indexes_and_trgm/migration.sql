-- Optimize missing indexes, add pg_trgm GIN indexes for ILIKE searches,
-- and drop duplicate/redundant indexes identified by the EGM audit.

-- 1. New B-tree indexes aligned with prisma/schema.prisma
CREATE INDEX IF NOT EXISTS "Player_email_idx"
  ON "Player"("email");

CREATE INDEX IF NOT EXISTS "Match_isTemplate_eventScope_deletedAt_scheduledAt_createdAt_idx"
  ON "Match"("isTemplate", "eventScope", "deletedAt", "scheduledAt" DESC, "createdAt" DESC);

CREATE INDEX IF NOT EXISTS "match_comments_authorId_idx"
  ON "match_comments"("authorId");

CREATE INDEX IF NOT EXISTS "guardian_invites_createdByUserId_idx"
  ON "guardian_invites"("createdByUserId");

CREATE INDEX IF NOT EXISTS "athlete_claims_userId_status_idx"
  ON "athlete_claims"("userId", "status");

CREATE INDEX IF NOT EXISTS "subscriptions_billing_exemption_id_status_idx"
  ON "subscriptions"("billing_exemption_id", "status");

-- 2. Partial indexes for low-selectivity operational queries
CREATE INDEX IF NOT EXISTS "users_active_deletion_scheduled_idx"
  ON "users"("deletion_scheduled_for")
  WHERE "isActive" = true AND "deletion_scheduled_for" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "match_annotation_sessions_active_created_idx"
  ON "match_annotation_sessions"("createdAt")
  WHERE "isActive" = true;

-- 3. Trigram extension & GIN indexes for leading-wildcard ILIKE queries
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "Player_name_trgm_idx"
  ON "Player" USING GIN ("name" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Player_nickname_trgm_idx"
  ON "Player" USING GIN ("nickname" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Player_club_trgm_idx"
  ON "Player" USING GIN ("club" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Match_tournamentName_trgm_idx"
  ON "Match" USING GIN ("tournamentName" gin_trgm_ops)
  WHERE "deletedAt" IS NULL AND "tournamentName" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "training_centers_name_trgm_idx"
  ON "training_centers" USING GIN ("name" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "users_name_trgm_idx"
  ON "users" USING GIN ("name" gin_trgm_ops);

-- 4. Drop duplicate and exact-prefix redundant indexes
DROP INDEX IF EXISTS "Match_unique_active_annotation_per_user_idx";
DROP INDEX IF EXISTS "Notification_recipient_idx";
DROP INDEX IF EXISTS "PointLog_matchId_idx";
DROP INDEX IF EXISTS "PointLog_matchId_voidedAt_idx";
