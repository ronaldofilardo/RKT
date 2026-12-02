import { listPlayers } from '../player-service-queries.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: {
      findMany: jest.fn(),
    },
  },
}));

describe('listPlayers no contexto de clube (treinador do clube)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('filtra todos os atletas com PlayerCT ACTIVE do ctId quando ctId é informado', async () => {
    (prisma.player.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 'p-1', name: 'Atleta 1' },
      { id: 'p-2', name: 'Atleta 2' },
    ]);

    const result = await listPlayers(null, 50, 'coach-1', undefined, 'ct-alpha');

    expect(prisma.player.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { playerCts: { some: { ctId: 'ct-alpha', status: 'ACTIVE' } } },
      }),
    );
    expect(result).toHaveLength(2);
  });
});
