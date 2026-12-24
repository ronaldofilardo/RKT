const mockFetchAllPlans = jest.fn();

jest.mock('@/core/billing/plans-repository', () => ({
  fetchAllPlans: () => mockFetchAllPlans(),
}));

jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn(), error: jest.fn(), info: jest.fn() } }));

import {
  shouldBlockUnderpayment,
  isLatestSubscriptionInvoice,
  isFirstInvoiceUnderpaid,
} from '../webhook-payment-guards.logic';

describe('webhook-payment-guards.logic', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia pagamento confirmado abaixo do valor esperado', () => {
    expect(shouldBlockUnderpayment(100, 'inv-1', 50, true, 'PAYMENT_CONFIRMED')).toBe(true);
    expect(shouldBlockUnderpayment(100, 'inv-1', 100, true, 'PAYMENT_CONFIRMED')).toBe(false);
    expect(shouldBlockUnderpayment(100, 'inv-1', 50, false, 'PAYMENT_CREATED')).toBe(false);
  });

  it('identifica se a fatura é a mais recente da assinatura', async () => {
    const tx = { invoice: { findFirst: jest.fn().mockResolvedValue({ id: 'inv-2' }) } };
    await expect(isLatestSubscriptionInvoice(tx, 'sub-1', 'inv-2')).resolves.toBe(true);
    await expect(isLatestSubscriptionInvoice(tx, 'sub-1', 'inv-1')).resolves.toBe(false);
  });

  it('detecta subpagamento na primeira cobrança assíncrona pelo catálogo do banco', async () => {
    mockFetchAllPlans.mockResolvedValue([
      { id: 'ATLETA_PRO', monthlyPrice: 19.99, yearlyPrice: 199.99 },
    ]);
    await expect(
      isFirstInvoiceUnderpaid(
        { planTier: 'ATLETA_PRO', cycle: 'YEARLY' },
        { id: 'pay-1', value: 100 } as any,
        'PAYMENT_CONFIRMED',
      ),
    ).resolves.toBe(true);
    await expect(
      isFirstInvoiceUnderpaid(
        { planTier: 'ATLETA_PRO', cycle: 'MONTHLY' },
        { id: 'pay-2', value: 19.99 } as any,
        'PAYMENT_CONFIRMED',
      ),
    ).resolves.toBe(false);
  });
});
