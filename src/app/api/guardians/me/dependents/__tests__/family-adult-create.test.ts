import { createFamilyAdultBeneficiary } from '../family-adult-create.logic';

const mockSubFindFirst = jest.fn();
const mockGuardianLinkCount = jest.fn();
const mockPlayerCount = jest.fn();
const mockUserFindUnique = jest.fn();
const mockUserFindFirst = jest.fn();
const mockTransaction = jest.fn();
const mockLoadExemption = jest.fn();
const mockIssueLink = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findFirst: (...a: unknown[]) => mockSubFindFirst(...a) },
    guardianLink: { count: (...a: unknown[]) => mockGuardianLinkCount(...a) },
    player: { count: (...a: unknown[]) => mockPlayerCount(...a) },
    user: {
      findUnique: (...a: unknown[]) => mockUserFindUnique(...a),
      findFirst: (...a: unknown[]) => mockUserFindFirst(...a),
    },
    $transaction: (...a: unknown[]) => mockTransaction(...a),
  },
}));

jest.mock('@/services/billing-exemption-eval.service', () => ({
  loadTargetExemptionState: (...a: unknown[]) => mockLoadExemption(...a),
}));

jest.mock('@/services/athlete-first-access-link.logic', () => ({
  issueAthleteFirstAccessLink: (...a: unknown[]) => mockIssueLink(...a),
}));

jest.mock('@/services/accessService', () => ({
  invalidateActor: jest.fn(),
}));

const ADULT_INPUT = {
  minorName: 'Carlos Adulto',
  minorBirthDate: '2000-05-10',
  adultEmail: 'carlos@familia.com',
  relationship: 'PAI' as const,
  purposes: [],
  declaration: false,
  termsVersion: '2.0',
  contentHash: 'v2.0',
};

describe('createFamilyAdultBeneficiary', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('bloqueia com 403 quando titular não tem plano Família nem isenção Família', async () => {
    mockSubFindFirst.mockResolvedValue(null);
    mockLoadExemption.mockResolvedValue({ accessGrant: null, accessEvaluation: null });

    const res = await createFamilyAdultBeneficiary({ guardianUserId: 'g-1', input: ADULT_INPUT });
    expect(res).toMatchObject({ ok: false, status: 403, error: 'FAMILY_PLAN_REQUIRED' });
  });

  it('cria beneficiário 18+ sem tutela ECA e emite Link de Primeiro Acesso no Plano Família', async () => {
    mockSubFindFirst.mockResolvedValue({ id: 'sub-fam' });
    mockGuardianLinkCount.mockResolvedValue(1);
    mockPlayerCount.mockResolvedValue(0);
    mockUserFindUnique.mockResolvedValue(null);
    mockTransaction.mockResolvedValue({
      player: { id: 'p-adult', name: 'Carlos Adulto' },
      user: { id: 'u-adult', email: 'carlos@familia.com' },
    });
    mockIssueLink.mockResolvedValue({ token: 'tok-adult', expiresAt: new Date('2027-01-06T00:00:00.000Z') });

    const res = await createFamilyAdultBeneficiary({ guardianUserId: 'g-1', input: ADULT_INPUT });
    expect(res).toMatchObject({
      ok: true, playerId: 'p-adult', adultBeneficiary: true, firstAccessToken: 'tok-adult',
    });
  });
});
