-- Expand-only migration: snapshot de consumo de partidas no encerramento da isenção + índice de histórico global
ALTER TABLE "billing_exemptions"
  ADD COLUMN IF NOT EXISTS "matches_used_at_close" INTEGER;

ALTER TABLE "billing_exemptions"
  DROP CONSTRAINT IF EXISTS "billing_exemptions_matches_used_at_close_check";

ALTER TABLE "billing_exemptions"
  ADD CONSTRAINT "billing_exemptions_matches_used_at_close_check"
  CHECK ("matches_used_at_close" IS NULL OR "matches_used_at_close" >= 0);

CREATE INDEX IF NOT EXISTS "billing_exemptions_granted_at_idx"
  ON "billing_exemptions" ("granted_at" DESC);
