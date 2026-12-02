jest.mock('@/lib/prisma', () => ({
  prisma: { match: { findMany: jest.fn() } },
}));

import { prisma } from '@/lib/prisma';
import { computePoolStats } from '../pool-stats.logic';

describe('computePoolStats', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna eligible false quando não atinge mínimo de jogos ou atletas', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null, pointLog: [{ type: 'ACE' }] },
    ]);

    const res = await computePoolStats({ ctId: 'ct-1', poolMinGames: 2, poolMinAthletes: 2 });
    expect(res.eligible).toBe(false);
    expect(res.gameCount).toBe(1);
    expect(res.athleteCount).toBe(2);
    expect(res.aggregates).toBeNull();
  });

  it('calcula médias agregadas sem nomes quando thresholds são atingidos', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      {
        player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null,
        pointLog: [{ type: 'ACE' }, { type: 'ACE' }, { type: 'WINNER' }, { type: 'UNFORCED_ERROR' }],
      },
      {
        player1Id: 'p3', player2Id: 'p4', player1PartnerId: null, player2PartnerId: null,
        pointLog: [{ type: 'WINNER' }, { type: 'FORCED_ERROR' }, { type: 'DOUBLE_FAULT' }],
      },
    ]);

    const res = await computePoolStats({ ctId: 'ct-1', poolMinGames: 2, poolMinAthletes: 4 });
    expect(res.eligible).toBe(true);
    expect(res.gameCount).toBe(2);
    expect(res.athleteCount).toBe(4);
    expect(res.aggregates).toEqual({
      acesPerGame: 1,
      winnersPerGame: 1,
      unforcedErrorsPerGame: 0.5,
      forcedErrorsPerGame: 0.5,
      doubleFaultsPerGame: 0.5,
    });
  });
});
