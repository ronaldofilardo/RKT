const mockPlayerFindUnique = jest.fn();
const mockSubFindFirst = jest.fn();
const mockLoadExemption = jest.fn();
const mockFindFamilyHolder = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findUnique: (...args: unknown[]) => mockPlayerFindUnique(...args) },
    subscription: { findFirst: (...args: unknown[]) => mockSubFindFirst(...args) },
  },
}));
jest.mock('@/services/billing-exemption-eval.service', () => ({
  loadTargetExemptionState: (...args: unknown[]) => mockLoadExemption(...args),
}));
jest.mock('@/services/athlete-guardian-billing-quota.logic', () => ({
  findFamilyHolderUserId: (...args: unknown[]) => mockFindFamilyHolder(...args),
}));

import { assertNotCoveredByInheritedAccess } from '../exemptions-overlap-guard.logic';

describe('assertNotCoveredByInheritedAccess', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubFindFirst.mockResolvedValue(null);
    mockLoadExemption.mockResolvedValue({ accessEvaluation: null, trialBlockedByExemption: false });
    mockFindFamilyHolder.mockResolvedValue(null);
  });

  it('bloqueia com 409 quando atleta já está coberto por Academia ativa', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p1', coachAthleteLinks: [],
      playerCts: [{ ctId: 'ct-1', ct: { status: 'ACTIVE', closureStatus: 'NONE', billingExempt: false, subscriptions: [{ id: 's1' }] } }],
    });
    await expect(assertNotCoveredByInheritedAccess('u1')).rejects.toMatchObject({ status: 409, code: 'CONFLICT' });
  });

  it('bloqueia com 409 quando atleta já está coberto por Treinador Particular isento', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p1', playerCts: [], coachAthleteLinks: [{ coachUserId: 'u-coach' }],
    });
    mockLoadExemption.mockResolvedValue({ accessEvaluation: { active: true }, trialBlockedByExemption: false });
    await expect(assertNotCoveredByInheritedAccess('u1')).rejects.toMatchObject({ status: 409, code: 'CONFLICT' });
  });

  it('bloqueia com 409 quando dependente já está coberto por plano/isenção Família', async () => {
    mockPlayerFindUnique.mockResolvedValue({ id: 'p1', playerCts: [], coachAthleteLinks: [] });
    mockFindFamilyHolder.mockResolvedValue('u-holder');
    mockSubFindFirst.mockResolvedValue({ id: 'sub-fam' });
    await expect(assertNotCoveredByInheritedAccess('u1')).rejects.toMatchObject({ status: 409, code: 'CONFLICT' });
  });
});
