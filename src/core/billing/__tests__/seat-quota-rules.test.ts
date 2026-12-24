import { evaluateSeatQuotaSoftCap } from '../seat-quota-rules';
import { BILLING_PLANS } from '../billing-plans';

describe('evaluateSeatQuotaSoftCap', () => {
  const perf = BILLING_PLANS.find((p) => p.id === 'CT_PERFORMANCE')!;
  const full = BILLING_PLANS.find((p) => p.id === 'CT_FULL')!;

  it('retorna null quando contagem está dentro da cota', () => {
    expect(evaluateSeatQuotaSoftCap({
      currentPlan: perf, allPlans: BILLING_PLANS, seatKind: 'ATHLETE', currentCount: 25,
    })).toBeNull();
  });

  it('sugere upgrade para plano superior ao ultrapassar limite de atletas', () => {
    const warning = evaluateSeatQuotaSoftCap({
      currentPlan: perf, allPlans: BILLING_PLANS, seatKind: 'ATHLETE', currentCount: 26,
    });
    expect(warning).toMatchObject({
      exceeded: true,
      seatKind: 'ATHLETE',
      currentCount: 26,
      limit: 25,
      extraCount: 1,
      suggestedUpgradePlanId: 'CT_FULL',
      contactSupport: false,
    });
    expect(warning?.message).toMatch(/upgrade para o plano Academia Full/i);
  });

  it('orienta contato com suporte quando já está no plano máximo', () => {
    const warning = evaluateSeatQuotaSoftCap({
      currentPlan: full, allPlans: BILLING_PLANS, seatKind: 'COACH', currentCount: 11,
    });
    expect(warning).toMatchObject({
      exceeded: true,
      seatKind: 'COACH',
      currentCount: 11,
      limit: 10,
      extraCount: 1,
      suggestedUpgradePlanId: null,
      contactSupport: true,
    });
    expect(warning?.message).toMatch(/suporte/i);
  });
});
