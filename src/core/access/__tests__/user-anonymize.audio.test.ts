jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn(), update: jest.fn() },
    match: { count: jest.fn() },
    membership: { updateMany: jest.fn() },
    matchComment: { updateMany: jest.fn() },
    pointLog: { updateMany: jest.fn() },
    player: { update: jest.fn() },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
  },
}));

import { prisma } from '@/lib/prisma';
import { anonymizeUserAndPlayer } from '../user-anonymize.logic';

describe('anonymizeUserAndPlayer — descarte de notas de áudio', () => {
  beforeEach(() => jest.clearAllMocks());

  it('limpa audioNote, audioNoteMime e audioNoteDuration em matchComment e pointLog', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'u1',
      isActive: true,
      email: 'atleta@rkt.com',
      athleteProfile: { id: 'p1' },
    });
    (prisma.match.count as jest.Mock).mockResolvedValue(2);

    const res = await anonymizeUserAndPlayer('u1');
    expect(res).toEqual({ userId: 'u1', playerId: 'p1', thirdPartyMatchesCount: 2 });
    expect(prisma.matchComment.updateMany).toHaveBeenCalledWith({
      where: { authorId: 'u1', audioNote: { not: null } },
      data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
    });
    expect(prisma.pointLog.updateMany).toHaveBeenCalledWith({
      where: { match: { createdByUserId: 'u1' }, audioNote: { not: null } },
      data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
    });
  });
});
