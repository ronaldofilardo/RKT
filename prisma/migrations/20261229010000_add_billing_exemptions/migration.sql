-- Expand-only migration: BillingExemption (2 camadas ortogonais) + trial_expired_at em training_centers + desconto em subscriptions

ALTER TABLE "training_centers" ADD COLUMN IF NOT EXISTS "trial_expired_at" TIMESTAMP(3);

ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "billing_exemption_id" TEXT;
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "effective_value" DECIMAL(10, 2);
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "discount_invoices_paid" INTEGER NOT NULL DEFAULT 0;

ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'BILLING_EXEMPT_GRANTED';

CREATE TABLE IF NOT EXISTS "billing_exemptions" (
  "id" TEXT NOT NULL,
  "target_type" TEXT NOT NULL,
  "ct_id" TEXT,
  "user_id" TEXT,
  "layer" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "time_enabled" BOOLEAN NOT NULL DEFAULT false,
  "cycle_days" INTEGER NOT NULL DEFAULT 30,
  "auto_renew" BOOLEAN NOT NULL DEFAULT false,
  "max_cycles" INTEGER,
  "matches_enabled" BOOLEAN NOT NULL DEFAULT false,
  "match_limit" INTEGER,
  "expires_at" TIMESTAMP(3),
  "discount_percent" INTEGER,
  "discount_fixed_cents" INTEGER,
  "duration_cycles" INTEGER,
  "reason_code" TEXT NOT NULL,
  "notes" TEXT,
  "granted_by_user_id" TEXT NOT NULL,
  "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revoked_by_user_id" TEXT,
  "revoked_at" TIMESTAMP(3),
  "revoke_mode" TEXT,
  "revoke_reason" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "billing_exemptions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "billing_exemptions_target_xor_chk" CHECK (
    ("target_type" = 'CT' AND "ct_id" IS NOT NULL AND "user_id" IS NULL) OR
    ("target_type" = 'USER' AND "user_id" IS NOT NULL AND "ct_id" IS NULL)
  ),
  CONSTRAINT "billing_exemptions_layer_chk" CHECK ("layer" IN ('ACCESS_GRANT', 'FEE_DISCOUNT')),
  CONSTRAINT "billing_exemptions_status_chk" CHECK ("status" IN ('ACTIVE', 'EXHAUSTED', 'REVOKED')),
  CONSTRAINT "billing_exemptions_discount_pct_chk" CHECK (
    "discount_percent" IS NULL OR ("discount_percent" >= 1 AND "discount_percent" <= 99)
  ),
  CONSTRAINT "billing_exemptions_ct_id_fkey" FOREIGN KEY ("ct_id") REFERENCES "training_centers"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "billing_exemptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "billing_exemptions_granted_by_user_id_fkey" FOREIGN KEY ("granted_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "billing_exemptions_revoked_by_user_id_fkey" FOREIGN KEY ("revoked_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "billing_exemptions_ct_id_layer_status_idx" ON "billing_exemptions"("ct_id", "layer", "status");
CREATE INDEX IF NOT EXISTS "billing_exemptions_user_id_layer_status_idx" ON "billing_exemptions"("user_id", "layer", "status");
CREATE INDEX IF NOT EXISTS "billing_exemptions_status_layer_idx" ON "billing_exemptions"("status", "layer");

CREATE UNIQUE INDEX IF NOT EXISTS "billing_exemptions_ct_layer_active_key"
  ON "billing_exemptions"("ct_id", "layer")
  WHERE "status" = 'ACTIVE' AND "ct_id" IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "billing_exemptions_user_layer_active_key"
  ON "billing_exemptions"("user_id", "layer")
  WHERE "status" = 'ACTIVE' AND "user_id" IS NOT NULL;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_billing_exemption_id_fkey') THEN
    ALTER TABLE "subscriptions"
      ADD CONSTRAINT "subscriptions_billing_exemption_id_fkey"
      FOREIGN KEY ("billing_exemption_id") REFERENCES "billing_exemptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill idempotente de academias com billing_exempt = true para BillingExemption (TIME_RENEWING)
INSERT INTO "billing_exemptions" (
  "id", "target_type", "ct_id", "layer", "status",
  "time_enabled", "cycle_days", "auto_renew", "matches_enabled",
  "reason_code", "granted_by_user_id", "granted_at", "created_at", "updated_at"
)
SELECT
  'legacy_ct_' || tc."id", 'CT', tc."id", 'ACCESS_GRANT', 'ACTIVE',
  true, 30, true, false,
  'LEGACY_MIGRATION',
  COALESCE(
    (SELECT u."id" FROM "users" u WHERE u."role" = 'ADMIN' ORDER BY u."createdAt" ASC LIMIT 1),
    (SELECT u."id" FROM "users" u ORDER BY u."createdAt" ASC LIMIT 1)
  ),
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "training_centers" tc
WHERE tc."billing_exempt" = true
  AND EXISTS (SELECT 1 FROM "users" LIMIT 1)
  AND NOT EXISTS (
    SELECT 1 FROM "billing_exemptions" be
    WHERE be."ct_id" = tc."id" AND be."layer" = 'ACCESS_GRANT' AND be."status" = 'ACTIVE'
  );

-- Backfill idempotente de usuários com billing_exempt = true para BillingExemption (TIME_RENEWING)
INSERT INTO "billing_exemptions" (
  "id", "target_type", "user_id", "layer", "status",
  "time_enabled", "cycle_days", "auto_renew", "matches_enabled",
  "reason_code", "granted_by_user_id", "granted_at", "created_at", "updated_at"
)
SELECT
  'legacy_usr_' || u."id", 'USER', u."id", 'ACCESS_GRANT', 'ACTIVE',
  true, 30, true, false,
  'LEGACY_MIGRATION',
  COALESCE(
    (SELECT a."id" FROM "users" a WHERE a."role" = 'ADMIN' ORDER BY a."createdAt" ASC LIMIT 1),
    u."id"
  ),
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "users" u
WHERE u."billing_exempt" = true
  AND u."role" <> 'ADMIN'
  AND NOT EXISTS (
    SELECT 1 FROM "billing_exemptions" be
    WHERE be."user_id" = u."id" AND be."layer" = 'ACCESS_GRANT' AND be."status" = 'ACTIVE'
  );
