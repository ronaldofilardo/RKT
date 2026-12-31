import { prisma } from '@/lib/prisma';
import { cachedQuery } from '@/lib/server-cache.logic';
import { isMinor } from '@/core/access/age';
import { resolvePlayerDisplayName } from '@/core/access/minor-name-resolver';

export const PUBLIC_MATCH_POOL_TAG = 'public-match-pool';
const DEFAULT_POOL_LIMIT = 20;

type PoolPlayerRow = {
  id: string;
  name: string;
  nickname: string | null;
  birthDate?: Date | null;
} | null | undefined;

function formatPublicPoolPlayer(player: PoolPlayerRow, matchId: string) {
  if (!player) return player ?? null;
  const minor = isMinor(player.birthDate ? new Date(player.birthDate) : null);
  return {
    id: player.id,
    name: resolvePlayerDisplayName({ player, matchId, isDirectlyInvolved: false }),
    nickname: minor ? null : player.nickname,
  };
}

async function queryPublicPool({
  cursor,
  limit = DEFAULT_POOL_LIMIT,
}: {
  cursor?: string | null;
  limit?: number;
}) {
  const rows = await prisma.match.findMany({
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    where: { isPublicTemplate: true, deletedAt: null },
    orderBy: [{ scheduledAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
    select: {
      id: true,
      format: true,
      matchType: true,
      sportType: true,
      courtType: true,
      scheduledAt: true,
      tournamentName: true,
      clubName: true,
      category: true,
      round: true,
      ctId: true,
      createdAt: true,
      player1: { select: { id: true, name: true, nickname: true, birthDate: true } },
      player2: { select: { id: true, name: true, nickname: true, birthDate: true } },
      player1Partner: { select: { id: true, name: true, nickname: true, birthDate: true } },
      player2Partner: { select: { id: true, name: true, nickname: true, birthDate: true } },
      _count: { select: { annotations: true } },
    },
  });

  return rows.map(({ _count, ...rest }) => ({
    ...rest,
    player1: formatPublicPoolPlayer(rest.player1, rest.id),
    player2: formatPublicPoolPlayer(rest.player2, rest.id),
    player1Partner: formatPublicPoolPlayer(rest.player1Partner, rest.id),
    player2Partner: formatPublicPoolPlayer(rest.player2Partner, rest.id),
    annotationCount: _count.annotations,
  }));
}

const queryPublicPoolFirstPageCached = cachedQuery(
  () => queryPublicPool({ cursor: null, limit: DEFAULT_POOL_LIMIT }),
  ['public-match-pool-p1'],
  { revalidate: 30, tags: [PUBLIC_MATCH_POOL_TAG] },
);

/**
 * Lista o pool global de cartazes públicos (sem filtro de CT),
 * com pseudonimização obrigatória de menores (ECA Digital).
 * Cacheia apenas a primeira página padrão para evitar explosão de cardinalidade.
 */
export async function listPublicPool({
  cursor,
  limit = DEFAULT_POOL_LIMIT,
}: {
  cursor?: string | null;
  limit?: number;
}) {
  if (!cursor && limit === DEFAULT_POOL_LIMIT) {
    return queryPublicPoolFirstPageCached();
  }
  return queryPublicPool({ cursor, limit });
}

export type PublicPoolItem = Awaited<ReturnType<typeof listPublicPool>>[number];
