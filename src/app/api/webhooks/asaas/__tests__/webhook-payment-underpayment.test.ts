jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    asaasWebhookEvent: { update: jest.fn().mockResolvedValue({}) },
    subscription: { findUnique: jest.fn(), update: jest.fn() },
    invoice: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    user: { update: jest.fn() },
  };
  mock.$transaction = jest.fn((cb: (tx: typeof mock) => unknown) => cb(mock));
  return { prisma: mock };
});
jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn(), error: jest.fn(), info: jest.fn() } }));
jest.mock('@/services/accessService', () => ({ invalidateActor: jest.fn() }));
jest.mock('@/services/ct-billing-guard', () => ({ invalidateCtAccessCache: jest.fn() }));
jest.mock('@/core/billing/plans-repository', () => ({
  fetchAllPlans: jest.fn().mockResolvedValue([
    { id: 'RESPONSAVEL_PRO', monthlyPrice: 29.99, yearlyPrice: 299.9 },
  ]),
}));

import { prisma } from '@/lib/prisma';
import { processWebhookPaymentEvent } from '../webhook-payment.logic';
import { invalidateActor } from '@/services/accessService';

const mockPrisma = prisma as unknown as Record<string, Record<string, jest.Mock>>;

describe('processWebhookPaymentEvent — underpayment da 1ª fatura', () => {
  beforeEach(() => jest.clearAllMocks());

  it('não ativa assinatura nem canOperate quando 1ª fatura tem valor inferior ao plano', async () => {
    mockPrisma.invoice.findUnique.mockResolvedValueOnce(null);
    mockPrisma.subscription.findUnique.mockResolvedValueOnce({
      id: 'sub-resp-1',
      userId: 'u-resp-1',
      ctId: null,
      planTier: 'RESPONSAVEL_PRO',
      cycle: 'MONTHLY',
      status: 'TRIAL',
    });

    await processWebhookPaymentEvent(
      {
        id: 'pay-under-1',
        subscription: 'sub_asaas_1',
        status: 'CONFIRMED',
        value: 5.0,
        dueDate: '2026-12-24',
      },
      'PAYMENT_CONFIRMED',
      'evt-1',
    );

    expect(mockPrisma.subscription.update).not.toHaveBeenCalled();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(mockPrisma.invoice.create).not.toHaveBeenCalled();
    expect(invalidateActor).not.toHaveBeenCalled();
    expect(mockPrisma.asaasWebhookEvent.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'evt-1' },
        data: expect.objectContaining({ error: expect.stringContaining('UNDERPAYMENT_FIRST_INVOICE') }),
      }),
    );
  });
});
