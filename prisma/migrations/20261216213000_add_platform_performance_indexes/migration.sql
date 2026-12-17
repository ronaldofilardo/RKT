-- Fatia 1 (Performance): índices compostos para Player, Match, PointLog, PlayerCT, CoachAthleteLink, GuardianInvite, Subscription e Invoice
CREATE INDEX IF NOT EXISTS "Player_createdByUserId_idx" ON "Player"("createdByUserId");

CREATE INDEX IF NOT EXISTS "Match_createdByUserId_ctId_deletedAt_idx" ON "Match"("createdByUserId", "ctId", "deletedAt");
CREATE INDEX IF NOT EXISTS "Match_isPublicTemplate_deletedAt_scheduledAt_createdAt_idx" ON "Match"("isPublicTemplate", "deletedAt", "scheduledAt" DESC, "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Match_sourceMatchId_createdByUserId_deletedAt_idx" ON "Match"("sourceMatchId", "createdByUserId", "deletedAt");
CREATE INDEX IF NOT EXISTS "Match_player1PartnerId_createdAt_idx" ON "Match"("player1PartnerId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Match_player2PartnerId_createdAt_idx" ON "Match"("player2PartnerId", "createdAt" DESC);
DROP INDEX IF EXISTS "Match_player1PartnerId_idx";
DROP INDEX IF EXISTS "Match_player2PartnerId_idx";

CREATE INDEX IF NOT EXISTS "PointLog_matchId_voidedAt_sequenceNumber_idx" ON "PointLog"("matchId", "voidedAt", "sequenceNumber");

CREATE INDEX IF NOT EXISTS "player_cts_playerId_status_idx" ON "player_cts"("playerId", "status");
CREATE INDEX IF NOT EXISTS "player_cts_ctId_status_since_idx" ON "player_cts"("ctId", "status", "since" DESC);
DROP INDEX IF EXISTS "player_cts_ctId_status_idx";

CREATE INDEX IF NOT EXISTS "coach_athlete_links_coachUserId_status_idx" ON "coach_athlete_links"("coachUserId", "status");

CREATE INDEX IF NOT EXISTS "guardian_invites_playerId_createdAt_idx" ON "guardian_invites"("playerId", "createdAt" DESC);

CREATE INDEX IF NOT EXISTS "subscriptions_ct_id_status_updated_at_idx" ON "subscriptions"("ct_id", "status", "updated_at" DESC);
CREATE INDEX IF NOT EXISTS "subscriptions_user_id_ct_id_status_updated_at_idx" ON "subscriptions"("user_id", "ct_id", "status", "updated_at" DESC);
DROP INDEX IF EXISTS "subscriptions_ct_id_status_idx";
DROP INDEX IF EXISTS "subscriptions_user_id_ct_id_status_idx";

CREATE INDEX IF NOT EXISTS "invoices_subscription_id_created_at_idx" ON "invoices"("subscription_id", "created_at" DESC);
