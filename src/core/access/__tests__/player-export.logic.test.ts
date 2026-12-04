import { exportUserData } from '../user-export.logic';
import { exportAdminPlayerData } from '../admin-player-export.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    player: { findUnique: jest.fn() },
    match: { findMany: jest.fn() },
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('user-export & admin-player-export', () => {
  beforeEach(() => jest.clearAllMocks());

  it('exportUserData busca partidas por player.id e mascara adversário menor', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'u-1', email: 'a@b.com', name: 'João', role: 'ATLETA', club: null,
      isActive: true, canOperate: true, createdAt: new Date(), updatedAt: new Date(),
    });
    (mockPrisma.player.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'p-1', name: 'João', club: null, ranking: 100, birthDate: new Date('2000-01-01'),
    });
    (mockPrisma.match.findMany as jest.Mock).mockResolvedValueOnce([
      {
        id: 'm-1', finishedAt: new Date('2026-12-01'), scoreState: null, winnerId: 'p-1',
        player1: { id: 'p-1', name: 'João', birthDate: new Date('2000-01-01') },
        player2: { id: 'p-minor-123456', name: 'Pedro Menor', birthDate: new Date('2012-05-01') },
        player1Partner: null, player2Partner: null,
      },
    ]);

    const res = await exportUserData('u-1');
    expect(mockPrisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ OR: [{ player1Id: 'p-1' }, { player2Id: 'p-1' }, { player1PartnerId: 'p-1' }, { player2PartnerId: 'p-1' }] }),
      }),
    );
    expect(res.matchHistory[0].opponentName).toBe('Atleta #123456');
    expect(res.matchHistory[0].opponentId).toBeNull();
  });

  it('exportAdminPlayerData exporta partidas completas e mascara terceiros menores', async () => {
    (mockPrisma.player.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'p-prov', name: 'Lucas Provisório', nickname: null, birthDate: new Date('2011-01-01'),
      club: 'CT Alpha', ranking: null, retentionExpiresAt: null, userId: null,
    });
    (mockPrisma.match.findMany as jest.Mock).mockResolvedValueOnce([
      {
        id: 'm-2', format: 'SINGLES', state: 'FINISHED', sportType: 'TENNIS', courtType: 'CLAY',
        scheduledAt: null, startedAt: null, finishedAt: null, scoreState: { sets: [] }, winnerId: 'p-prov',
        player1: { id: 'p-prov', name: 'Lucas Provisório', birthDate: new Date('2011-01-01') },
        player2: { id: 'p-other-abcdef', name: 'Menor 2', birthDate: new Date('2013-01-01') },
        player1Partner: null, player2Partner: null,
        pointLog: [{ id: 'pl-1', winnerId: 'p-prov', type: 'WINNER', serverId: 'p-prov', sequenceNumber: 1, timestamp: new Date() }],
      },
    ]);

    const res = await exportAdminPlayerData('p-prov');
    expect(res?.player.id).toBe('p-prov');
    expect(res?.matches[0].participants.player2?.name).toBe('Atleta #ABCDEF');
    expect(res?.matches[0].pointLogs).toHaveLength(1);
  });
});
