import { calculateBillingState, resolveBillingTarget } from '../quota-engine.logic';

describe('quota-engine / billing-target (bypass RESPONSAVEL sem activeArea)', () => {
  it('bloqueia conta com canOperate=false mesmo quando activeArea é null', () => {
    const state = calculateBillingState({
      activeArea: null,
      activeContextId: null,
      canOperate: false,
      hasActivePaidPlan: false,
      matchesCount: 0,
      accountCreatedAt: new Date(),
    });
    expect(state.canCreateMatch).toBe(false);
    expect(state.target).toBe('RESPONSAVEL');
  });

  it('resolveBillingTarget retorna RESPONSAVEL para activeContextId RESPONSAVEL', () => {
    expect(resolveBillingTarget({ activeArea: null, activeContextId: 'RESPONSAVEL' })).toBe('RESPONSAVEL');
  });

  it('ignora isenção sem plano de responsável quando canOperate=false mesmo sem activeArea', () => {
    const state = calculateBillingState({
      activeArea: null,
      activeContextId: null,
      canOperate: false,
      hasActivePaidPlan: false,
      matchesCount: 0,
      accountCreatedAt: new Date(),
      accessExemption: {
        active: true, exhausted: false, cycleQuotaReached: false,
        exemptionKind: 'ACTIVE_LIMITED', combineMode: 'OR', grantedPlanTier: null,
        cycleNumber: 1, cycleStartAt: new Date(), cycleEndAt: null,
        matchesLimit: 10, matchesUsed: 0, daysRemaining: 30, isLastFree: false, message: 'Ativa',
      },
    });
    expect(state.canCreateMatch).toBe(false);
  });
});
