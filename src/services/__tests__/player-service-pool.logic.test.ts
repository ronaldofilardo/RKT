jest.mock('@/lib/prisma', () => ({
  prisma: { player: { findMany: jest.fn() } },
}));

import { prisma } from '@/lib/prisma';
import { listPoolPlayers } from '../player-service-pool.logic';

const mockFindMany = prisma.player.findMany as jest.MockedFunction<any>;

describe('listPoolPlayers (D1=B pool público estrito + mergedIntoId null)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([]);
  });

  it('exige poolVisible=true, mergedIntoId=null, exclui provisionais e protege busca por nome de menores no pool global', async () => {
    await listPoolPlayers({ q: 'Carlos', limit: 20 });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          mergedIntoId: null,
          poolVisible: true,
          NOT: expect.arrayContaining([{ identityStatus: 'PROVISIONAL', userId: null }]),
          OR: expect.arrayContaining([
            { nickname: { contains: 'Carlos', mode: 'insensitive' } },
            { athleteCode: { contains: 'Carlos', mode: 'insensitive' } },
            {
              AND: [
                { birthDate: { lte: expect.any(Date) } },
                { name: { contains: 'Carlos', mode: 'insensitive' } },
              ],
            },
          ]),
        }),
      }),
    );
  });

  it('não exige poolVisible quando filtrado por CTs do próprio ator (myClub=true)', async () => {
    await listPoolPlayers({ ctIds: ['ct-1'], limit: 20 });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          mergedIntoId: null,
          playerCts: { some: { ctId: { in: ['ct-1'] }, status: 'ACTIVE' } },
        },
      }),
    );
  });
});
