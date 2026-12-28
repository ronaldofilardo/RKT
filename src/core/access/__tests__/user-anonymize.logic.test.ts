jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn(), update: jest.fn() },
    match: { count: jest.fn() },
    membership: { updateMany: jest.fn() },
    player: { update: jest.fn() },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
  },
}));

import { anonymizeUserAndPlayer } from '../user-anonymize.logic';
import { prisma } from '@/lib/prisma';

describe('anonymizeUserAndPlayer (B.2 cl. 7.3)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('anonimiza User e Player, encerra memberships e conta partidas de terceiros preservadas', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'u-1',
      isActive: true,
      email: 'atleta@rkt.com',
      athleteProfile: { id: 'p-1' },
    });
    (prisma.match.count as jest.Mock).mockResolvedValue(4);

    const res = await anonymizeUserAndPlayer('u-1');

    expect(res).toEqual({ userId: 'u-1', playerId: 'p-1', thirdPartyMatchesCount: 4 });
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-1' }, data: expect.objectContaining({ name: 'Usuário Anonimizado', isActive: false }) }),
    );
    expect(prisma.membership.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u-1', status: 'ACTIVE' }, data: expect.objectContaining({ status: 'ENDED' }) }),
    );
    expect(prisma.player.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'p-1' }, data: expect.objectContaining({ name: 'Atleta Anonimizado', cpf: null }) }),
    );
  });
});
