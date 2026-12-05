import { classifySubscriptionClosureOrigin } from '../account-closure-audit-rules';

const now = new Date('2026-12-04T12:00:00Z');
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

describe('classifySubscriptionClosureOrigin', () => {
  it('retorna REQUESTED quando closureStatus é APPROVED ou há rescissionReason', () => {
    expect(classifySubscriptionClosureOrigin({ closureStatus: 'APPROVED', now })).toBe('REQUESTED');
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'CANCELED', rescissionReason: 'NOT_USING', now })).toBe('REQUESTED');
    expect(classifySubscriptionClosureOrigin({ isUserActive: false, now })).toBe('REQUESTED');
  });

  it('retorna NON_PAYMENT_CLOSED quando CANCELED sem rescissionReason, INACTIVE ou PAST_DUE >= 30 dias', () => {
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'CANCELED', now })).toBe('NON_PAYMENT_CLOSED');
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'INACTIVE', now })).toBe('NON_PAYMENT_CLOSED');
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'PAST_DUE', pastDueSince: daysAgo(35), now })).toBe('NON_PAYMENT_CLOSED');
  });

  it('retorna NON_PAYMENT_PAST_DUE quando PAST_DUE entre 5 e 29 dias', () => {
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'PAST_DUE', pastDueSince: daysAgo(12), now })).toBe('NON_PAYMENT_PAST_DUE');
  });

  it('retorna null quando assinatura está ACTIVE ou em carência inicial (< 5 dias)', () => {
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'ACTIVE', now })).toBeNull();
    expect(classifySubscriptionClosureOrigin({ subscriptionStatus: 'PAST_DUE', pastDueSince: daysAgo(2), now })).toBeNull();
  });
});
