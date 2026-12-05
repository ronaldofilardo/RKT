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
): Promise<{ ids: string[]; total: number } | null> {
  if (typeof prisma.$queryRaw !== 'function') return null;

  const rows = await prisma.$queryRaw<Array<{ id: string | null; total: number }>>`
    WITH visible_matches AS (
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
    ),
    page AS (
      SELECT id, "createdAt"
      FROM visible_matches
      ORDER BY "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    ),
    total AS (
      SELECT COUNT(DISTINCT CASE
        WHEN m."isTemplate" OR m."isPublicTemplate" THEN m.id
        ELSE COALESCE(m."sourceMatchId", m.id)
      END)::int AS count
      FROM visible_matches visible
      JOIN "Match" m ON m.id = visible.id
    )
    SELECT page.id, total.count
    FROM total
    LEFT JOIN page ON TRUE
    ORDER BY page."createdAt" DESC NULLS LAST
  `;

  return {
    ids: rows.flatMap((row) => row.id === null ? [] : [row.id]),
    total: rows[0]?.total ?? 0,
  };
}
