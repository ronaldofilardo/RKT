-- Expand-only migration: motivo e autor do encerramento de vínculo em memberships e player_cts.

ALTER TABLE "memberships"
  ADD COLUMN IF NOT EXISTS "ended_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "ended_by_user_id" TEXT;

ALTER TABLE "player_cts"
  ADD COLUMN IF NOT EXISTS "ended_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "ended_by_user_id" TEXT;
