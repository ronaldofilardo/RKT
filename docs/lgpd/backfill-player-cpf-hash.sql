-- LGPD / ADR-0010 — Fase 2: Diagnóstico e backfill de cpfHash/cpfLast2 em Player
-- ATENÇÃO: NÃO executar automaticamente. Rodar em janela controlada com revisão do DBA.
-- Requer extensão pgcrypto e substituição de :'CPF_PEPPER' pelo pepper de produção
-- (preferencialmente rodar via script Node reutilizando src/core/athlete/cpf.ts:hashCpf).

-- 1) Diagnóstico pré-backfill (somente leitura)
SELECT
  COUNT(*) AS total_players,
  COUNT(*) FILTER (WHERE "cpf" IS NOT NULL AND "cpf" <> '') AS with_plaintext_cpf,
  COUNT(*) FILTER (WHERE "cpf" IS NOT NULL AND "cpf" <> '' AND ("cpfHash" IS NULL OR "cpfLast2" IS NULL)) AS missing_hash_or_last2,
  COUNT(*) FILTER (WHERE "cpf" IS NOT NULL AND "cpf" <> '' AND "userId" IS NOT NULL) AS redundant_with_user_cpf
FROM "Player";

-- 2) Backfill seguro de cpfLast2 (idempotente)
UPDATE "Player"
SET "cpfLast2" = RIGHT(REGEXP_REPLACE("cpf", '\D', '', 'g'), 2)
WHERE "cpf" IS NOT NULL
  AND LENGTH(REGEXP_REPLACE("cpf", '\D', '', 'g')) = 11
  AND ("cpfLast2" IS NULL OR "cpfLast2" = '');

-- 3) Diagnóstico de GuardianInvite e LoginAttempt
SELECT COUNT(*) AS guardian_invites_plaintext_missing_hash
FROM "guardian_invites"
WHERE "preGuardianCpf" IS NOT NULL
  AND "preGuardianCpf" <> ''
  AND "preGuardianCpfHash" IS NULL;

SELECT COUNT(*) AS login_attempts_with_plaintext_cpf
FROM "login_attempts"
WHERE "cpf" IS NOT NULL AND "cpf" <> '';

-- 4) Após refatorar os 4 fluxos de provisionamento (ver docs/ste-dev.md) e confirmar
--    missing_hash_or_last2 = 0, criar migration Fase 3 com:
--    ALTER TABLE "Player" DROP COLUMN "cpf";
--    ALTER TABLE "guardian_invites" DROP COLUMN "preGuardianCpf";
--    ALTER TABLE "login_attempts" DROP COLUMN "cpf";
