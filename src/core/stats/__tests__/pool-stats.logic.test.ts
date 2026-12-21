jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findMany: jest.fn() },
    player: { findMany: jest.fn() },
    consentRecord: { findMany: jest.fn() },
    pointLog: { groupBy: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { computePoolStats } from '../pool-stats.logic';

const ADULT_BIRTH = new Date('1995-01-01');
const MINOR_BIRTH = new Date(new Date().getFullYear() - 14, 0, 1);

describe('computePoolStats', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna eligible false quando não atinge mínimo de jogos ou atletas', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm1', player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null },
    ]);
    (prisma.player.findMany as jest.Mock).mockResolvedValue([
      { id: 'p1', birthDate: ADULT_BIRTH },
      { id: 'p2', birthDate: ADULT_BIRTH },
    ]);
    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([]);

    const res = await computePoolStats({ ctId: 'ct-1', poolMinGames: 2, poolMinAthletes: 2 });
    expect(res.eligible).toBe(false);
    expect(res.gameCount).toBe(1);
    expect(res.athleteCount).toBe(2);
    expect(res.aggregates).toBeNull();
    expect(prisma.pointLog.groupBy).not.toHaveBeenCalled();
  });

  it('calcula médias agregadas via groupBy no banco quando thresholds são atingidos', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm1', player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null },
      { id: 'm2', player1Id: 'p3', player2Id: 'p4', player1PartnerId: null, player2PartnerId: null },
    ]);
    (prisma.player.findMany as jest.Mock).mockResolvedValue([
      { id: 'p1', birthDate: ADULT_BIRTH },
      { id: 'p2', birthDate: ADULT_BIRTH },
      { id: 'p3', birthDate: ADULT_BIRTH },
      { id: 'p4', birthDate: ADULT_BIRTH },
    ]);
    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.pointLog.groupBy as jest.Mock).mockResolvedValue([
      { type: 'ACE', _count: { _all: 2 } },
      { type: 'WINNER', _count: { _all: 2 } },
      { type: 'UNFORCED_ERROR', _count: { _all: 1 } },
      { type: 'FORCED_ERROR', _count: { _all: 1 } },
      { type: 'DOUBLE_FAULT', _count: { _all: 1 } },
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
    expect(prisma.pointLog.groupBy).toHaveBeenCalledWith({
      by: ['type'],
      where: { matchId: { in: ['m1', 'm2'] }, voidedAt: null },
      _count: { _all: true },
    });
  });

  it('exclui partidas com menor sem consentimento STATS ativo', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm1', player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null },
      { id: 'm2', player1Id: 'p3', player2Id: 'p4', player1PartnerId: null, player2PartnerId: null },
    ]);
    (prisma.player.findMany as jest.Mock).mockResolvedValue([
      { id: 'p1', birthDate: MINOR_BIRTH },
      { id: 'p2', birthDate: ADULT_BIRTH },
      { id: 'p3', birthDate: ADULT_BIRTH },
      { id: 'p4', birthDate: ADULT_BIRTH },
    ]);
    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.pointLog.groupBy as jest.Mock).mockResolvedValue([{ type: 'ACE', _count: { _all: 4 } }]);

    const res = await computePoolStats({ ctId: 'ct-1', poolMinGames: 1, poolMinAthletes: 2 });
    expect(res.eligible).toBe(true);
    expect(res.gameCount).toBe(1);
    expect(res.athleteCount).toBe(2);
    expect(prisma.pointLog.groupBy).toHaveBeenCalledWith({
      by: ['type'],
      where: { matchId: { in: ['m2'] }, voidedAt: null },
      _count: { _all: true },
    });
  });

  it('inclui menor quando possui consentimento STATS ativo', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm1', player1Id: 'p1', player2Id: 'p2', player1PartnerId: null, player2PartnerId: null },
    ]);
    (prisma.player.findMany as jest.Mock).mockResolvedValue([
      { id: 'p1', birthDate: MINOR_BIRTH },
      { id: 'p2', birthDate: ADULT_BIRTH },
    ]);
    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([{ playerId: 'p1' }]);
    (prisma.pointLog.groupBy as jest.Mock).mockResolvedValue([{ type: 'WINNER', _count: { _all: 3 } }]);

    const res = await computePoolStats({ ctId: 'ct-1', poolMinGames: 1, poolMinAthletes: 2 });
    expect(res.eligible).toBe(true);
    expect(res.gameCount).toBe(1);
    expect(res.aggregates?.winnersPerGame).toBe(3);
  });
});
