CREATE INDEX IF NOT EXISTS "Match_ctId_deletedAt_idx"
ON "Match" ("ctId", "deletedAt");

CREATE INDEX IF NOT EXISTS "Match_createdByUserId_deletedAt_state_idx"
ON "Match" ("createdByUserId", "deletedAt", "state");

CREATE INDEX IF NOT EXISTS "Membership_ctId_kind_status_createdAt_idx"
ON "memberships" ("ctId", "kind", "status", "createdAt" DESC);

CREATE INDEX IF NOT EXISTS "PlayerCT_ctId_status_idx"
ON "player_cts" ("ctId", "status");

CREATE INDEX IF NOT EXISTS "Subscription_userId_ctId_status_idx"
ON "subscriptions" ("user_id", "ct_id", "status");

CREATE INDEX IF NOT EXISTS "Notification_recipient_idx"
ON "Notification" ("recipientId");
