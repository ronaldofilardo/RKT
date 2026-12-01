-- Migration: 20261130000000_add_training_center_billing_exempt
-- Objetivo: Flag de isenção de cobrança para clubes e academias (TrainingCenter)

ALTER TABLE "training_centers"
ADD COLUMN IF NOT EXISTS "billing_exempt" BOOLEAN NOT NULL DEFAULT false;
