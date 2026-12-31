-- Backfill poolVisible = true para atletas adultos (18+) não-provisionais já existentes (LGPD + ECA Digital).
-- Menores (< 18) e registros sem birthDate permanecem em opt-in estrito pelo responsável.
UPDATE "Player"
SET
  "poolVisible" = true,
  "poolVisibleSince" = COALESCE("poolVisibleSince", NOW())
WHERE
  "mergedIntoId" IS NULL
  AND "poolVisible" = false
  AND "birthDate" IS NOT NULL
  AND "birthDate" <= (CURRENT_DATE - INTERVAL '18 years')
  AND NOT ("identityStatus" = 'PROVISIONAL' AND "userId" IS NULL);
