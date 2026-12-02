import { prisma } from '@/lib/prisma';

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

/** Calcula médias agregadas anônimas do CT respeitando os thresholds mínimos de jogos e atletas. */
export async function computePoolStats(input: PoolStatsInput): Promise<PoolStatsResult> {
  const matches = await prisma.match.findMany({
    where: { ctId: input.ctId, deletedAt: null, isTemplate: false, state: 'FINISHED' },
    select: {
      player1Id: true,
      player2Id: true,
      player1PartnerId: true,
      player2PartnerId: true,
      pointLog: { where: { voidedAt: null }, select: { type: true } },
    },
  });

  const athletes = new Set<string>();
  for (const m of matches) {
    if (m.player1Id) athletes.add(m.player1Id);
    if (m.player2Id) athletes.add(m.player2Id);
    if (m.player1PartnerId) athletes.add(m.player1PartnerId);
    if (m.player2PartnerId) athletes.add(m.player2PartnerId);
  }

  const gameCount = matches.length;
  const athleteCount = athletes.size;
  if (gameCount < input.poolMinGames || athleteCount < input.poolMinAthletes || gameCount === 0) {
    return { eligible: false, athleteCount, gameCount, aggregates: null };
  }

  let aces = 0;
  let winners = 0;
  let unforcedErrors = 0;
  let forcedErrors = 0;
  let doubleFaults = 0;

  for (const m of matches) {
    for (const pt of m.pointLog) {
      if (pt.type === 'ACE') aces += 1;
      else if (pt.type === 'WINNER') winners += 1;
      else if (pt.type === 'UNFORCED_ERROR') unforcedErrors += 1;
      else if (pt.type === 'FORCED_ERROR') forcedErrors += 1;
      else if (pt.type === 'DOUBLE_FAULT') doubleFaults += 1;
    }
  }

  return {
    eligible: true,
    athleteCount,
    gameCount,
    aggregates: {
      acesPerGame: round2(aces / gameCount),
      winnersPerGame: round2(winners / gameCount),
      unforcedErrorsPerGame: round2(unforcedErrors / gameCount),
      forcedErrorsPerGame: round2(forcedErrors / gameCount),
      doubleFaultsPerGame: round2(doubleFaults / gameCount),
    },
  };
}
