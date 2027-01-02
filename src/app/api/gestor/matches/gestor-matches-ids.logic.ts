import { prisma } from '@/lib/prisma';

/**
 * Busca paginada de IDs de partidas visíveis ao CT via UNION indexado,
 * preservando janelas `[since, endedAt]` para atletas e treinadores ativos, inativos ou encerrados.
 */
export async function findClubMatchIdsPage(
  ctId: string,
  _staffUserIds: string[],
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
      JOIN "memberships" mship ON mship."ctId" = ${ctId} AND mship."userId" = m."createdByUserId"
      WHERE m."deletedAt" IS NULL
        AND (
          mship."status" = 'ACTIVE'
          OR (
            mship."status" IN ('SUSPENDED', 'ENDED')
            AND m."createdAt" >= mship."createdAt"
            AND m."createdAt" <= COALESCE(mship."endedAt", NOW())
          )
        )
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "Match" sm ON sm.id = m."sourceMatchId"
      WHERE m."deletedAt" IS NULL AND sm."ctId" = ${ctId}
        AND (
          sm."eventScope"::text = 'PRIVATE_CLUB'
          OR m."isOfficialClubAnnotation" = TRUE
          OR EXISTS (
            SELECT 1 FROM "MatchAssignedCoach" mac
            WHERE mac."matchId" = sm.id AND mac."coachId" = m."createdByUserId"
          )
        )
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" IN ('ACTIVE', 'INACTIVE', 'ENDED') AND m."player1Id" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."visibility"::text <> 'PRIVATE' AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
        AND (pct."endedAt" IS NULL OR m."createdAt" <= pct."endedAt")
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" IN ('ACTIVE', 'INACTIVE', 'ENDED') AND m."player2Id" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."visibility"::text <> 'PRIVATE' AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
        AND (pct."endedAt" IS NULL OR m."createdAt" <= pct."endedAt")
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" IN ('ACTIVE', 'INACTIVE', 'ENDED') AND m."player1PartnerId" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."visibility"::text <> 'PRIVATE' AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
        AND (pct."endedAt" IS NULL OR m."createdAt" <= pct."endedAt")
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "player_cts" pct ON pct."ctId" = ${ctId} AND pct."status" IN ('ACTIVE', 'INACTIVE', 'ENDED') AND m."player2PartnerId" = pct."playerId"
      WHERE m."deletedAt" IS NULL AND m."visibility"::text <> 'PRIVATE' AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
        AND (pct."endedAt" IS NULL OR m."createdAt" <= pct."endedAt")
      UNION
      SELECT m.id, m."createdAt" FROM "Match" m
      JOIN "Player" p ON p."userId" = m."createdByUserId"
      JOIN "player_cts" pct ON pct."playerId" = p.id AND pct."ctId" = ${ctId} AND pct."status" IN ('ACTIVE', 'INACTIVE', 'ENDED')
      WHERE m."deletedAt" IS NULL AND m."visibility"::text <> 'PRIVATE' AND m."createdAt" >= COALESCE(pct."since", '1970-01-01'::timestamptz)
        AND (pct."endedAt" IS NULL OR m."createdAt" <= pct."endedAt")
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
