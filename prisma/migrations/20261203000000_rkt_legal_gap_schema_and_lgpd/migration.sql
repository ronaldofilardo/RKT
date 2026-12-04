-- AlterEnum: adiciona status INACTIVE para contas pós-D+60 reativáveis mediante solicitação
ALTER TYPE "SubscriptionStatus" ADD VALUE IF NOT EXISTS 'INACTIVE';

-- AlterTable: adiciona campos de auditoria de reajuste, rescisão e inativação em subscriptions
ALTER TABLE "subscriptions"
  ADD COLUMN IF NOT EXISTS "rescission_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "reajuste_notified_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "inactivated_at" TIMESTAMP(3);

-- AlterTable: adiciona retenção LGPD em Player
ALTER TABLE "Player"
  ADD COLUMN IF NOT EXISTS "retention_expires_at" TIMESTAMP(3);

-- AlterTable: LGPD Expand/Contract em login_attempts (hashes SHA-256 e ip opcional)
ALTER TABLE "login_attempts"
  ALTER COLUMN "ip" DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS "ip_hash" TEXT,
  ADD COLUMN IF NOT EXISTS "cpf_hash" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "login_attempts_ip_hash_createdAt_idx" ON "login_attempts"("ip_hash", "createdAt");
CREATE INDEX IF NOT EXISTS "login_attempts_cpf_hash_createdAt_idx" ON "login_attempts"("cpf_hash", "createdAt");
