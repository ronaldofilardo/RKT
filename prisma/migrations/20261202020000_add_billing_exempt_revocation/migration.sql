-- AlterTable: adiciona janela de 30 dias para revogação de isenção administrativa (A.1 cl. 11.2)
ALTER TABLE "training_centers"
  ADD COLUMN IF NOT EXISTS "billing_exempt_revoked_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "billing_exempt_notified_at" TIMESTAMP(3);

-- AlterEnum: adiciona tipo de notificação de revogação de isenção administrativa
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'BILLING_EXEMPT_REVOKED';
