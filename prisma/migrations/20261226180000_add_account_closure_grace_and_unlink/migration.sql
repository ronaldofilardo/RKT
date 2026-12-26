-- Expand-only migration: carência de 7 dias no User, MINOR_WITHOUT_GUARDIAN, RESPONSAVEL em InviteCreatorKind e tabela ClubUnlinkRequest.

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "deletion_requested_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "deletion_scheduled_for" TIMESTAMP(3);

ALTER TYPE "InviteCreatorKind" ADD VALUE IF NOT EXISTS 'RESPONSAVEL';

ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'MINOR_WITHOUT_GUARDIAN';

DO $$ BEGIN
  CREATE TYPE "ClubUnlinkTargetType" AS ENUM ('ATHLETE', 'COACH');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ClubUnlinkRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'AUTO_APPROVED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "club_unlink_requests" (
  "id" TEXT NOT NULL,
  "ct_id" TEXT NOT NULL,
  "target_type" "ClubUnlinkTargetType" NOT NULL,
  "player_id" TEXT,
  "membership_id" TEXT,
  "requested_by_user_id" TEXT NOT NULL,
  "resolved_by_user_id" TEXT,
  "reason" TEXT,
  "status" "ClubUnlinkRequestStatus" NOT NULL DEFAULT 'PENDING',
  "sla_expires_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TIMESTAMP(3),

  CONSTRAINT "club_unlink_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "club_unlink_requests_ct_id_status_idx"
  ON "club_unlink_requests"("ct_id", "status");
CREATE INDEX IF NOT EXISTS "club_unlink_requests_requested_by_user_id_status_idx"
  ON "club_unlink_requests"("requested_by_user_id", "status");
CREATE INDEX IF NOT EXISTS "club_unlink_requests_status_sla_expires_at_idx"
  ON "club_unlink_requests"("status", "sla_expires_at");

DO $$ BEGIN
  ALTER TABLE "club_unlink_requests"
    ADD CONSTRAINT "club_unlink_requests_ct_id_fkey"
    FOREIGN KEY ("ct_id") REFERENCES "training_centers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "club_unlink_requests"
    ADD CONSTRAINT "club_unlink_requests_player_id_fkey"
    FOREIGN KEY ("player_id") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "club_unlink_requests"
    ADD CONSTRAINT "club_unlink_requests_membership_id_fkey"
    FOREIGN KEY ("membership_id") REFERENCES "memberships"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "club_unlink_requests"
    ADD CONSTRAINT "club_unlink_requests_requested_by_user_id_fkey"
    FOREIGN KEY ("requested_by_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "club_unlink_requests"
    ADD CONSTRAINT "club_unlink_requests_resolved_by_user_id_fkey"
    FOREIGN KEY ("resolved_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
