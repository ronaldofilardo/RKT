-- F4 / Onda 1.4 & 1.5: Retenção fiscal (Restrict em Subscription/Invoice) e unicidade parcial de assinatura ACTIVE.

-- Troca FKs de Subscription de CASCADE para RESTRICT
ALTER TABLE "subscriptions" DROP CONSTRAINT IF EXISTS "subscriptions_user_id_fkey";
ALTER TABLE "subscriptions" DROP CONSTRAINT IF EXISTS "subscriptions_ct_id_fkey";
ALTER TABLE "subscriptions" DROP CONSTRAINT IF EXISTS "subscriptions_player_id_fkey";

ALTER TABLE "subscriptions"
  ADD CONSTRAINT "subscriptions_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "subscriptions"
  ADD CONSTRAINT "subscriptions_ct_id_fkey"
  FOREIGN KEY ("ct_id") REFERENCES "training_centers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "subscriptions"
  ADD CONSTRAINT "subscriptions_player_id_fkey"
  FOREIGN KEY ("player_id") REFERENCES "Player"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Troca FK de Invoice -> Subscription de CASCADE para RESTRICT
ALTER TABLE "invoices" DROP CONSTRAINT IF EXISTS "invoices_subscription_id_fkey";
ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_subscription_id_fkey"
  FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Índices únicos parciais garantindo no máximo 1 assinatura ACTIVE por escopo
CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_unique_active_ct_idx"
  ON "subscriptions" ("ct_id")
  WHERE "status" = 'ACTIVE' AND "ct_id" IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_unique_active_player_idx"
  ON "subscriptions" ("player_id")
  WHERE "status" = 'ACTIVE' AND "player_id" IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_unique_active_user_personal_idx"
  ON "subscriptions" ("user_id")
  WHERE "status" = 'ACTIVE' AND "user_id" IS NOT NULL AND "ct_id" IS NULL AND "player_id" IS NULL;
