-- Sincronização do histórico de migrations com schema.prisma (encerramento de clube + billing_exempt)
ALTER TABLE "training_centers"
  ADD COLUMN IF NOT EXISTS "closure_status" TEXT NOT NULL DEFAULT 'NONE',
  ADD COLUMN IF NOT EXISTS "closure_requested_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "closure_requested_by_user_id" TEXT,
  ADD COLUMN IF NOT EXISTS "closure_requested_by_name" TEXT,
  ADD COLUMN IF NOT EXISTS "closure_requested_by_email" TEXT,
  ADD COLUMN IF NOT EXISTS "closure_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "closure_decided_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "closure_decided_by_user_id" TEXT;

CREATE INDEX IF NOT EXISTS "training_centers_closure_status_idx"
  ON "training_centers"("closure_status");

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "billing_exempt" BOOLEAN NOT NULL DEFAULT false;
