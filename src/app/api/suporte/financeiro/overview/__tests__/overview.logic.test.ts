import { prisma } from '@/lib/prisma';
import { getFinancialOverviewLogic } from '../overview.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findMany: jest.fn() },
    user: { count: jest.fn() },
    invoice: { findMany: jest.fn() },
  },
}));

describe('getFinancialOverviewLogic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('conta apenas usuários elegíveis em trial e soma CANCELED + INACTIVE em suspended', async () => {
    (prisma.subscription.findMany as jest.Mock).mockResolvedValue([
      { status: 'ACTIVE', planTier: 'COACH_PRO', cycle: 'MONTHLY' },
      { status: 'TRIAL', planTier: 'COACH_START', cycle: 'MONTHLY' },
      { status: 'PAST_DUE', planTier: 'COACH_START', cycle: 'MONTHLY' },
      { status: 'CANCELED', planTier: 'CT_FULL', cycle: 'MONTHLY' },
      { status: 'INACTIVE', planTier: 'CT_PERFORMANCE', cycle: 'MONTHLY' },
    ]);
    (prisma.user.count as jest.Mock).mockResolvedValue(4);
    (prisma.invoice.findMany as jest.Mock).mockResolvedValue([
      { status: 'CONFIRMED', value: 79.99 },
      { status: 'RECEIVED', value: 49.99 },
      { status: 'PENDING', value: 199.99 },
    ]);

    const result = await getFinancialOverviewLogic();

    expect(result).toEqual({
      inTrial: 4,
      active: 1,
      pastDue: 1,
      suspended: 2,
      estimatedMrr: 79.99,
      totalPaidRevenue: 129.98,
      exemptions: { totalActive: 0, accessGrantCount: 0, feeDiscountCount: 0, longRunningRenewingCount: 0, expiredCount: 0 },
    });
    expect(prisma.user.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          isActive: true,
          billingExempt: false,
          role: { not: 'ADMIN' },
        }),
      }),
    );
  });
});
