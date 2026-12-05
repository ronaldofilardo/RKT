import { isBillingExemptActive, isCtBillingExemptActive } from '../billing-exempt-rules';

describe('billing-exempt-rules', () => {
  it('mantém entidade isenta apenas enquanto billingExempt é true (revogação imediata)', () => {
    expect(isBillingExemptActive({ billingExempt: true })).toBe(true);
    expect(isBillingExemptActive({ billingExempt: false })).toBe(false);
    expect(isBillingExemptActive(null)).toBe(false);
    expect(isCtBillingExemptActive({ billingExempt: false })).toBe(false);
  });
});
