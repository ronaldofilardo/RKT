import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export interface PoolStatsInput {
  ctId: string;
  poolMinGames: number;
  poolMinAthletes: number;
}

export interface PoolAggregates {
  acesPerGame: number;
  winnersPerGame: number;
  unforcedErrorsPerGame: number;
  forcedErrorsPerGame: number;
  doubleFaultsPerGame: number;
}

export interface PoolStatsResult {
  eligible: boolean;
  athleteCount: number;
  gameCount: number;
  aggregates: PoolAggregates | null;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function participantIdsOf(match: {
  player1Id: string | null;
  player2Id: string | null;
  player1PartnerId: string | null;
  player2PartnerId: string | null;
}): string[] {
  return [match.player1Id, match.player2Id, match.player1PartnerId, match.player2PartnerId].filter(
    (id): id is string => Boolean(id),
  );
}

async function resolveExcludedMinorIds(playerIds: string[]): Promise<Set<string>> {
  if (playerIds.length === 0) return new Set();
  const [players, statsConsents] = await Promise.all([
    prisma.player.findMany({ where: { id: { in: playerIds } }, select: { id: true, birthDate: true } }),
    prisma.consentRecord.findMany({
      where: { playerId: { in: playerIds }, purpose: 'STATS', revokedAt: null },
      select: { playerId: true },
    }),
  ]);
  const allowedMinorIds = new Set(statsConsents.map((c) => c.playerId));
  const now = new Date();
  const excluded = new Set<string>();
  for (const player of players) {
    if (player.birthDate && isMinor(player.birthDate, now) && !allowedMinorIds.has(player.id)) {
      excluded.add(player.id);
    }
  }
  return excluded;
}

/** Calcula médias agregadas anônimas do CT via groupBy no banco e filtro LGPD STATS para menores. */
export async function computePoolStats(input: PoolStatsInput): Promise<PoolStatsResult> {
  const matches = await prisma.match.findMany({
    where: { ctId: input.ctId, deletedAt: null, isTemplate: false, state: 'FINISHED' },
    select: { id: true, player1Id: true, player2Id: true, player1PartnerId: true, player2PartnerId: true },
  });

  const allPlayerIds = Array.from(new Set(matches.flatMap(participantIdsOf)));
  const excludedMinors = await resolveExcludedMinorIds(allPlayerIds);
  const eligibleMatches = matches.filter((m) => participantIdsOf(m).every((id) => !excludedMinors.has(id)));
  const athleteCount = new Set(eligibleMatches.flatMap(participantIdsOf)).size;
  const gameCount = eligibleMatches.length;

  if (gameCount < input.poolMinGames || athleteCount < input.poolMinAthletes || gameCount === 0) {
    return { eligible: false, athleteCount, gameCount, aggregates: null };
  }

  const grouped = await prisma.pointLog.groupBy({
    by: ['type'],
    where: { matchId: { in: eligibleMatches.map((m) => m.id) }, voidedAt: null },
    _count: { _all: true },
  });

  const counts = new Map(grouped.map((row) => [row.type, row._count._all]));
  return {
    eligible: true,
    athleteCount,
    gameCount,
    aggregates: {
      acesPerGame: round2((counts.get('ACE') ?? 0) / gameCount),
      winnersPerGame: round2((counts.get('WINNER') ?? 0) / gameCount),
      unforcedErrorsPerGame: round2((counts.get('UNFORCED_ERROR') ?? 0) / gameCount),
      forcedErrorsPerGame: round2((counts.get('FORCED_ERROR') ?? 0) / gameCount),
      doubleFaultsPerGame: round2((counts.get('DOUBLE_FAULT') ?? 0) / gameCount),
    },
  };
}
