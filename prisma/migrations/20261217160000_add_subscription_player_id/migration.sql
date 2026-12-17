-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "player_id" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscriptions_player_id_status_updated_at_idx" ON "subscriptions"("player_id", "status", "updated_at" DESC);

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_player_id_fkey'
  ) THEN
    ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
