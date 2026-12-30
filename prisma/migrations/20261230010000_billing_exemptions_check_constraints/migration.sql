-- Expand-only hardening: CHECK constraints espelhando validação Zod em billing_exemptions

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'billing_exemptions_discount_fixed_chk') THEN
    ALTER TABLE "billing_exemptions"
      ADD CONSTRAINT "billing_exemptions_discount_fixed_chk"
      CHECK ("discount_fixed_cents" IS NULL OR "discount_fixed_cents" >= 100);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'billing_exemptions_match_limit_chk') THEN
    ALTER TABLE "billing_exemptions"
      ADD CONSTRAINT "billing_exemptions_match_limit_chk"
      CHECK ("match_limit" IS NULL OR "match_limit" >= 1);
  END IF;
END $$;
