import { redeemShareLink } from '../spectator-redeem.service';
import { prisma } from '@/lib/prisma';
import { canShareMatchWithMinors } from '../spectator-share-minor-gate.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchShareLink: { findUnique: jest.fn(), update: jest.fn() },
    matchSpectator: { count: jest.fn(), upsert: jest.fn() },
    $transaction: jest.fn(),
  },
}));

jest.mock('../spectator-share-minor-gate.logic', () => ({
  canShareMatchWithMinors: jest.fn(),
}));

jest.mock('@/lib/spectate-token', () => ({
  hashSpectateToken: () => 'hashed-token',
}));

describe('redeemShareLink — gate soberano ECA Digital', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia resgate quando menor não possui consentimento BROADCAST ativo', async () => {
    (prisma.matchShareLink.findUnique as jest.Mock).mockResolvedValue({
      id: 'link-1',
      matchId: 'match-1',
      revokedAt: null,
      match: { id: 'match-1', state: 'LIVE', finishedAt: null, deletedAt: null, visibility: 'PUBLIC' },
    });
    (canShareMatchWithMinors as jest.Mock).mockResolvedValue(false);

    const result = await redeemShareLink({ token: 'tok-1' });

    expect(result).toEqual({
      ok: false,
      error: 'MINOR_BROADCAST_NOT_CONSENTED',
      status: 403,
    });
    expect(prisma.matchShareLink.update).not.toHaveBeenCalled();
  });
});
