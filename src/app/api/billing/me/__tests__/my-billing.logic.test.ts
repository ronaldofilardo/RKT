import { loadMyBillingPayload } from '../my-billing.logic';

const mockUserFindUnique = jest.fn();
const mockGuardianFindFirst = jest.fn();
const mockSubFindFirst = jest.fn();
const mockInvoiceFindMany = jest.fn();
const mockResolveBilling = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: (...a: unknown[]) => mockUserFindUnique(...a) },
    guardianLink: { findFirst: (...a: unknown[]) => mockGuardianFindFirst(...a) },
    subscription: { findFirst: (...a: unknown[]) => mockSubFindFirst(...a) },
    invoice: { findMany: (...a: unknown[]) => mockInvoiceFindMany(...a) },
  },
}));

jest.mock('@/app/api/auth/me/me-billing.logic', () => ({
  resolveUserBillingState: (...a: unknown[]) => mockResolveBilling(...a),
}));

const NOW = new Date('2026-12-30T12:00:00.000Z');

describe('loadMyBillingPayload', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('bloqueia com 403 MINOR_NO_BILLING quando atleta é menor de idade', async () => {
    mockUserFindUnique.mockResolvedValue({
      id: 'u-minor', role: 'ANNOTATOR', createdAt: NOW, billingExempt: false, trialExpiredAt: null,
      canOperate: true, memberships: [], athleteProfile: { id: 'p-1', birthDate: new Date('2014-05-01T00:00:00.000Z'), playerCts: [] },
    });
    mockGuardianFindFirst.mockResolvedValue({ id: 'gl-1' });

    await expect(loadMyBillingPayload({ id: 'u-minor', activeArea: 'ATLETA' }, NOW))
      .rejects.toMatchObject({ status: 403 });
  });

  it('retorna assinatura pessoal, forma de pagamento e faturas para adulto pagante', async () => {
    mockUserFindUnique.mockResolvedValue({
      id: 'u-adult', role: 'ANNOTATOR', createdAt: NOW, billingExempt: false, trialExpiredAt: null,
      canOperate: true, memberships: [], athleteProfile: { id: 'p-2', birthDate: new Date('1995-05-01T00:00:00.000Z'), playerCts: [] },
    });
    mockGuardianFindFirst.mockResolvedValue(null);
    mockResolveBilling.mockResolvedValue({ status: 'ACTIVE', canCreateMatch: true, message: 'Plano ativo', planId: 'ATLETA_PRO' });
    mockSubFindFirst.mockResolvedValue({
      id: 'sub-1', planTier: 'ATLETA_PRO', cycle: 'MONTHLY', status: 'ACTIVE',
      effectiveValue: '19.99', currentPeriodEnd: new Date('2027-01-30T00:00:00.000Z'), pastDueSince: null,
    });
    mockInvoiceFindMany.mockResolvedValue([{
      id: 'inv-1', dueDate: new Date('2026-12-30T00:00:00.000Z'), value: '19.99', status: 'PAID',
      billingType: 'PIX', invoiceUrl: 'https://pay.test/1', bankSlipUrl: null, pixCopiaECola: '000201', paidAt: NOW,
    }]);

    const res = await loadMyBillingPayload({ id: 'u-adult', activeArea: 'ATLETA' }, NOW);
    expect(res.coverage.kind).toBe('PERSONAL');
    expect(res.subscription?.planLabel).toBe('Atleta Pro');
    expect(res.subscription?.paymentMethod).toBe('PIX');
    expect(res.invoices).toHaveLength(1);
    expect(res.invoices[0].billingType).toBe('PIX');
  });

  it('retorna cobertura CLUB e omite assinatura do CT para TREINADOR_CLUBE', async () => {
    mockUserFindUnique.mockResolvedValue({
      id: 'u-coach', role: 'ANNOTATOR', createdAt: NOW, billingExempt: false, trialExpiredAt: null,
      canOperate: true,
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE', ct: { id: 'ct-1', name: 'CT RKT', status: 'ACTIVE' } }],
      athleteProfile: null,
    });
    mockResolveBilling.mockResolvedValue({ status: 'ACTIVE', canCreateMatch: true, message: 'Via clube', isLinkedToPayingEntity: true });
    mockSubFindFirst.mockResolvedValue(null);
    mockInvoiceFindMany.mockResolvedValue([]);

    const res = await loadMyBillingPayload({ id: 'u-coach', activeArea: 'TREINADOR_CLUBE', contextId: 'ct-1' }, NOW);
    expect(res.coverage.kind).toBe('CLUB');
    expect(res.coverage.label).toContain('CT RKT');
    expect(res.subscription).toBeNull();
  });
});
