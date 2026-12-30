-- Expand-only migration: adiciona combinador OR/AND entre Prazo e Partidas na Camada 1
ALTER TABLE "billing_exemptions"
  ADD COLUMN IF NOT EXISTS "combine_mode" TEXT NOT NULL DEFAULT 'OR';

ALTER TABLE "billing_exemptions"
  DROP CONSTRAINT IF EXISTS "billing_exemptions_combine_mode_check";

ALTER TABLE "billing_exemptions"
  ADD CONSTRAINT "billing_exemptions_combine_mode_check"
  CHECK ("combine_mode" IN ('OR', 'AND'));
