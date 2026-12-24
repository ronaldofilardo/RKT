import { resolveUserBillingState } from '../me-billing.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { count: jest.fn() },
    trainingCenter: { findUnique: jest.fn() },
    subscription: { findFirst: jest.fn() },
  },
}));

const mockMatchCount = prisma.match.count as jest.Mock;
const mockCtFindUnique = prisma.trainingCenter.findUnique as jest.Mock;
const mockSubFindFirst = prisma.subscription.findFirst as jest.Mock;
const OLD_DATE = new Date('2025-01-01T00:00:00Z');

describe('me-billing isolation (CT vs PARTICULAR)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const hybridMemberships = [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }];

  it('libera PARTICULAR com assinatura pessoal mesmo quando CT está expirado', async () => {
    mockMatchCount.mockResolvedValueOnce(10);
    mockSubFindFirst.mockResolvedValueOnce({ id: 'sub-pessoal' });

    const state = await resolveUserBillingState({
      userId: 'coach-1',
      role: 'ANNOTATOR',
      createdAt: OLD_DATE,
      activeContextId: 'PARTICULAR',
      activeArea: 'TREINADOR',
      memberships: hybridMemberships,
    });

    expect(state.status).toBe('ACTIVE');
    expect(state.canCreateMatch).toBe(true);
    expect(mockMatchCount).toHaveBeenCalledWith({
      where: { createdByUserId: 'coach-1', ctId: null, deletedAt: null, isTemplate: false, isPublicTemplate: false },
    });
    expect(mockCtFindUnique).not.toHaveBeenCalled();
  });

  it('bloqueia PARTICULAR após 3 partidas avulsas mesmo quando CT é isento/ativo', async () => {
    mockMatchCount.mockResolvedValueOnce(3);
    mockSubFindFirst.mockResolvedValueOnce(null);

    const state = await resolveUserBillingState({
      userId: 'coach-1',
      role: 'ANNOTATOR',
      createdAt: OLD_DATE,
      activeContextId: 'PARTICULAR',
      activeArea: 'TREINADOR',
      memberships: hybridMemberships,
    });

    expect(state.status).toBe('EXPIRED');
    expect(state.canCreateMatch).toBe(false);
    expect(mockCtFindUnique).not.toHaveBeenCalled();
  });

  it('bloqueia contexto do CT expirado mesmo que treinador tenha assinatura pessoal', async () => {
    mockMatchCount.mockResolvedValueOnce(20);

    const state = await resolveUserBillingState({
      userId: 'coach-1',
      role: 'ANNOTATOR',
      createdAt: OLD_DATE,
      activeContextId: 'ct-1',
      activeArea: 'TREINADOR',
      memberships: hybridMemberships,
      activeCt: {
        createdAt: OLD_DATE,
        billingExempt: false,
        billingExemptRevokedAt: null,
        subscriptions: [],
      },
    });

    expect(state.status).toBe('EXPIRED');
    expect(state.canCreateMatch).toBe(false);
    expect(mockMatchCount).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', deletedAt: null, isTemplate: false, isPublicTemplate: false },
    });
    expect(mockSubFindFirst).not.toHaveBeenCalled();
  });

  it('libera contexto do CT isento para o treinador logado no clube', async () => {
    mockMatchCount.mockResolvedValueOnce(50);

    const state = await resolveUserBillingState({
      userId: 'coach-1',
      role: 'ANNOTATOR',
      createdAt: OLD_DATE,
      activeContextId: 'ct-1',
      activeArea: 'TREINADOR',
      memberships: hybridMemberships,
      activeCt: {
        createdAt: OLD_DATE,
        billingExempt: true,
        billingExemptRevokedAt: null,
        subscriptions: [],
      },
    });

    expect(state.status).toBe('EXEMPT');
    expect(state.canCreateMatch).toBe(true);
  });
});
