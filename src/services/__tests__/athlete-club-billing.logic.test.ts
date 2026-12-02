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

  it('isenta atleta vinculado a clube em degustação do limite de 3 partidas', async () => {
    mockFindLinks.mockResolvedValueOnce([
      {
        ct: {
          id: 'ct-1',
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
      activeContextId: null,
      activeArea: 'ATLETA',
    });

    expect(res?.canCreateMatch).toBe(true);
    expect(res?.matchesLimit).toBeNull();
  });

  it('bloqueia atleta de clube expirado sem assinatura pessoal', async () => {
    mockFindLinks.mockResolvedValueOnce([
      {
        ct: {
          id: 'ct-1',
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
    });

    expect(res?.status).toBe('EXPIRED');
    expect(res?.canCreateMatch).toBe(false);
    expect(res?.matchesLimit).toBeNull();
  });
});
