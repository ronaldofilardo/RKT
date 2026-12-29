jest.mock('@/lib/prisma', () => ({
  prisma: { player: { findMany: jest.fn() } },
}));

import { prisma } from '@/lib/prisma';
import { listCreatorAvulsos } from '../player-avulsos-query.logic';

const mockFindMany = prisma.player.findMany as jest.MockedFunction<any>;

describe('listCreatorAvulsos (carteira privada de Atletas Avulsos)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([]);
  });

  it('filtra apenas PROVISIONAL sem conta e não mesclados criados pelo usuário (D1=B)', async () => {
    await listCreatorAvulsos({ userId: 'u-1', limit: 50 });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          createdByUserId: 'u-1',
          identityStatus: 'PROVISIONAL',
          userId: null,
          mergedIntoId: null,
        },
      }),
    );
  });

  it('inclui o próprio athletePlayerId quando includeSelf=true (autoseleção do Atleta Independente)', async () => {
    await listCreatorAvulsos({ userId: 'u-1', athletePlayerId: 'p-self', includeSelf: true });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { id: 'p-self', mergedIntoId: null },
            { createdByUserId: 'u-1', identityStatus: 'PROVISIONAL', userId: null, mergedIntoId: null },
          ],
        },
      }),
    );
  });
});
