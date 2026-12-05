import { prisma } from '@/lib/prisma';

/**
 * Busca paginada de IDs de partidas visíveis ao CT via UNION indexado,
 * preservando `createdAt >= since` por vínculo PlayerCT antes do LIMIT.
 */
export async function findClubMatchIdsPage(
  ctId: string,
  staffUserIds: string[],
  limit: number,
  offset: number,
): Promise<string[] | null> {
  if (typeof prisma.$queryRaw !== 'function') return null;

  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT sub.id
    FROM (
      SELECT m.id, m."createdAt" FROM "Match" m
      WHERE m."deletedAt" IS NULL AND m."ctId" = ${ctId}
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      WHERE m."deletedAt" IS NULL AND m."createdByUserId" = ANY(${staffUserIds}::text[])
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "Match" sm ON sm.id = m."sourceMatchId"
      WHERE m."deletedAt" IS NULL AND sm."ctId" = ${ctId} AND sm."eventScope"::text = 'PRIVATE_CLUB'
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" = 'ACTIVE' AND m."player1Id" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" = 'ACTIVE' AND m."player2Id" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" = 'ACTIVE' AND m."player1PartnerId" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" = 'ACTIVE' AND m."player2PartnerId" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "Player" p ON p."userId" = m."createdByUserId"
      JOIN "player_cts" pct ON pct."playerId" = p.id AND pct."ctId" = ${ctId} AND pct."status" = 'ACTIVE'
      WHERE m."deletedAt" IS NULL AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
    ) sub
    ORDER BY sub."createdAt" DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  return rows.map((r) => r.id);
}
