ALTER TABLE "Match" ALTER COLUMN "visibility" SET DEFAULT 'PRIVATE';

UPDATE "Match"
SET "visibility" = 'CIRCLE'
WHERE "visibility" = 'PLAYERS_ONLY'
  AND "eventScope" IN ('PRIVATE_CLUB', 'PRIVATE_COACH', 'PRIVATE_PLAYERS');

UPDATE "Match"
SET "visibility" = 'PRIVATE'
WHERE "visibility" = 'PLAYERS_ONLY';
