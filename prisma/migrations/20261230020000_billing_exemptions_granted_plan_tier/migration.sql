-- Expand-only migration: adiciona plano concedido para isenção de Responsável (RESPONSAVEL_PRO | FAMILY)
ALTER TABLE "billing_exemptions"
  ADD COLUMN IF NOT EXISTS "granted_plan_tier" TEXT;

ALTER TABLE "billing_exemptions"
  DROP CONSTRAINT IF EXISTS "billing_exemptions_granted_plan_tier_check";

ALTER TABLE "billing_exemptions"
  ADD CONSTRAINT "billing_exemptions_granted_plan_tier_check"
  CHECK ("granted_plan_tier" IS NULL OR "granted_plan_tier" IN ('RESPONSAVEL_PRO', 'FAMILY'));
