import { computeBillingExemptRevocationDate, isCtBillingExemptActive } from '../billing-exempt-rules';

describe('billing-exempt-rules', () => {
  const now = new Date('2026-12-02T12:00:00Z');

  it('calcula revogação exatamente 30 dias após a notificação', () => {
    const revokedAt = computeBillingExemptRevocationDate(now);
    expect(revokedAt.toISOString()).toBe('2027-01-01T12:00:00.000Z');
  });

  it('mantém CT isento enquanto billingExempt é true ou dentro da janela de 30 dias', () => {
    expect(isCtBillingExemptActive({ billingExempt: true }, now)).toBe(true);
    expect(isCtBillingExemptActive({ billingExempt: false, billingExemptRevokedAt: '2026-12-20T12:00:00Z' }, now)).toBe(true);
    expect(isCtBillingExemptActive({ billingExempt: false, billingExemptRevokedAt: '2026-12-01T12:00:00Z' }, now)).toBe(false);
    expect(isCtBillingExemptActive({ billingExempt: false, billingExemptRevokedAt: null }, now)).toBe(false);
  });
});
