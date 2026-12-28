import { resolveClubLinkedAthleteBilling } from '../athlete-club-billing.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    playerCT: { findMany: jest.fn() },
    subscription: { findFirst: jest.fn() },
  },
}));

const mockFindLinks = prisma.playerCT.findMany as jest.Mock;
const mockFindSub = prisma.subscription.findFirst as jest.Mock;

describe('resolveClubLinkedAthleteBilling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna null no contexto PARTICULAR para usar conta pessoal', async () => {
    const res = await resolveClubLinkedAthleteBilling({
      userId: 'u-1',
      activeContextId: 'PARTICULAR',
      activeArea: 'ATLETA',
    });

    expect(res).toBeNull();
    expect(mockFindLinks).not.toHaveBeenCalled();
  });

  it('aplica franquia de 3 partidas com target pessoal para atleta vinculado a clube em degustação', async () => {
    mockFindLinks.mockResolvedValueOnce([
      {
        ct: {
          id: 'ct-1',
          name: 'Clube Top',
          createdAt: new Date(),
          status: 'ACTIVE',
          billingExempt: false,
          billingExemptRevokedAt: null,
          subscriptions: [],
        },
      },
    ]);
    mockFindSub.mockResolvedValueOnce(null);

    const res = await resolveClubLinkedAthleteBilling({
      userId: 'u-1',
      activeContextId: 'ct_ct-1',
      activeArea: 'ATLETA',
    });

    expect(res?.canCreateMatch).toBe(true);
    expect(res?.matchesLimit).toBe(3);
    expect(res?.target).toBe('ATLETA_INDEPENDENTE');
    expect(mockFindLinks).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ ctId: 'ct-1' }),
    }));
  });

  it('faz fallback para franquia pessoal de 3 partidas com aviso CLUB_EXPIRED quando clube expira', async () => {
    mockFindLinks.mockResolvedValueOnce([
      {
        ct: {
          id: 'ct-1',
          name: 'Clube Expirado',
          createdAt: new Date('2024-01-01T00:00:00Z'),
          status: 'ACTIVE',
          billingExempt: false,
          billingExemptRevokedAt: null,
          subscriptions: [],
        },
      },
    ]);
    mockFindSub.mockResolvedValueOnce(null);

    const res = await resolveClubLinkedAthleteBilling({
      userId: 'u-1',
      activeContextId: null,
      activeArea: 'ATLETA',
      personalMatchesCount: 1,
    });

    expect(res?.status).toBe('FREE_TRIAL');
    expect(res?.canCreateMatch).toBe(true);
    expect(res?.matchesLimit).toBe(3);
    expect(res?.linkedEntityNotice).toBe('CLUB_EXPIRED');
    expect(res?.linkedEntityName).toBe('Clube Expirado');
  });
});
