-- Expand-only migration: suporte a beneficiário maior de 18 anos no Plano Família sem tutela ECA
ALTER TYPE "GuardianGateStatus" ADD VALUE IF NOT EXISTS 'FAMILY_ADULT';
