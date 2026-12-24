-- Add trial_expired_at column to users for post-trial retention tracking (expand-only).
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "trial_expired_at" TIMESTAMP(3);
