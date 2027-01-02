const mockLoadExemption = jest.fn();
const mockFindFamilyHolder = jest.fn();
const mockIsCovered = jest.fn();
const mockFetchAllPlans = jest.fn();
const mockSubFindFirst = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findFirst: (...args: unknown[]) => mockSubFindFirst(...args) },
  },
}));
jest.mock('../billing-exemption-eval.service', () => ({
  loadTargetExemptionState: (...args: unknown[]) => mockLoadExemption(...args),
}));
jest.mock('../athlete-guardian-billing-quota.logic', () => ({
  findFamilyHolderUserId: (...args: unknown[]) => mockFindFamilyHolder(...args),
  isPlayerCoveredByFamilyQuota: (...args: unknown[]) => mockIsCovered(...args),
}));
jest.mock('@/core/billing/plans-repository', () => ({
  fetchAllPlans: (...args: unknown[]) => mockFetchAllPlans(...args),
}));

import { resolveGuardianLinkedAthleteBilling } from '../athlete-guardian-billing.logic';

describe('resolveGuardianLinkedAthleteBilling (bloqueio FAMILY)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubFindFirst.mockResolvedValue(null);
    mockFindFamilyHolder.mockResolvedValue('u-holder');
    mockIsCovered.mockResolvedValue(true);
    mockFetchAllPlans.mockResolvedValue([{ id: 'FAMILY', name: 'Família', target: 'RESPONSAVEL', quotaAthletes: 3, isActive: true }]);
  });

  it('propaga EXPIRED quando isenção FAMILY do titular atinge cota de ciclo ou exaure', async () => {
    mockLoadExemption.mockResolvedValue({
      accessGrant: null,
      feeDiscount: null,
      trialBlockedByExemption: true,
      accessEvaluation: {
        active: false, exhausted: false, cycleQuotaReached: true,
        exemptionKind: 'CYCLE_QUOTA_REACHED', combineMode: 'OR', grantedPlanTier: 'FAMILY',
        cycleNumber: 1, cycleStartAt: new Date(), cycleEndAt: new Date(),
        matchesLimit: 20, matchesUsed: 20, daysRemaining: 10, isLastFree: false,
        message: 'Franquia do ciclo 1 atingida (20/20 partidas).',
      },
    });

    const billing = await resolveGuardianLinkedAthleteBilling({
      userId: 'u-dep', activeArea: 'ATLETA', playerId: 'p-dep',
      personalMatchesCount: 0, userCreatedAt: new Date(),
    });

    expect(billing).toMatchObject({
      status: 'EXPIRED',
      planId: 'FAMILY',
      canCreateMatch: false,
      exemptionKind: 'CYCLE_QUOTA_REACHED',
      matchesUsed: 20,
      matchesLimit: 20,
    });
  });

  it('mantém dependente bloqueado na 2ª requisição após EXHAUSTED/REVOKED (evita voltar ao trial)', async () => {
    mockLoadExemption.mockResolvedValue({
      accessGrant: null,
      feeDiscount: null,
      accessEvaluation: null,
      trialBlockedByExemption: true,
      lastClosedAccessPlanTier: 'FAMILY',
    });

    const billing = await resolveGuardianLinkedAthleteBilling({
      userId: 'u-dep', activeArea: 'ATLETA', playerId: 'p-dep',
      personalMatchesCount: 0, userCreatedAt: new Date(),
    });

    expect(billing).toMatchObject({
      status: 'EXPIRED',
      planId: 'FAMILY',
      canCreateMatch: false,
      exemptionKind: 'EXEMPT_ENDED',
    });
  });
});
