import { assertEligibleExemptionTarget } from '../exemptions-target-guard.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    trainingCenter: { findUnique: jest.fn() },
  },
}));
jest.mock('@/app/api/support/access-requests/support-access.logic', () => ({
  isProtectedTarget: jest.fn().mockResolvedValue(false),
}));

const { prisma } = jest.requireMock('@/lib/prisma');

describe('assertEligibleExemptionTarget — Responsável Conta Básica', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejeita ACCESS_GRANT em Conta Básica sem grantedPlanTier', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'u-basic', canOperate: false, guardianLinks: [{ id: 'gl-1' }],
    });
    await expect(
      assertEligibleExemptionTarget('u-sup', 'USER', 'u-basic', true, null),
    ).rejects.toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
  });

  it('aceita ACCESS_GRANT em Conta Básica quando grantedPlanTier é FAMILY', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'u-basic', canOperate: false, guardianLinks: [{ id: 'gl-1' }],
    });
    await expect(
      assertEligibleExemptionTarget('u-sup', 'USER', 'u-basic', true, 'FAMILY'),
    ).resolves.toBeUndefined();
  });

  it('aceita apenas FEE_DISCOUNT em Conta Básica sem exigir grantedPlanTier', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'u-basic', canOperate: false, guardianLinks: [{ id: 'gl-1' }],
    });
    await expect(
      assertEligibleExemptionTarget('u-sup', 'USER', 'u-basic', false, null),
    ).resolves.toBeUndefined();
  });
});
