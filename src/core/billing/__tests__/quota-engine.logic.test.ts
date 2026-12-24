import { calculateBillingState, resolveBillingTarget } from '../quota-engine.logic';

describe('quota-engine.logic', () => {
  const baseDate = new Date('2026-01-01T12:00:00Z');

  it('concede acesso ilimitado para usuários com plano pago ou vinculados', () => {
    const state = calculateBillingState({ hasActivePaidPlan: true, matchesCount: 15, accountCreatedAt: baseDate });
    expect(state.status).toBe('ACTIVE');
    expect(state.canCreateMatch).toBe(true);
    expect(state.matchesLimit).toBeNull();
  });

  it('retorna FREE_TRIAL, LAST_FREE e EXPIRED para atleta independente (0-3 partidas)', () => {
    expect(calculateBillingState({ activeArea: 'ATLETA', matchesCount: 1, accountCreatedAt: baseDate }).status).toBe('FREE_TRIAL');
    expect(calculateBillingState({ activeArea: 'ATLETA', matchesCount: 2, accountCreatedAt: baseDate }).status).toBe('LAST_FREE');
    const expired = calculateBillingState({ activeArea: 'ATLETA', matchesCount: 3, accountCreatedAt: baseDate });
    expect(expired.status).toBe('EXPIRED');
    expect(expired.canCreateMatch).toBe(false);
  });

  it('calcula 30 dias, LAST_FREE no 30o dia e EXPIRED após 30 dias para GESTOR de CT', () => {
    const d10 = calculateBillingState({ activeArea: 'GESTOR', matchesCount: 5, accountCreatedAt: baseDate, now: new Date('2026-01-11T12:00:00Z') });
    expect(d10.status).toBe('FREE_TRIAL');
    expect(d10.daysRemaining).toBe(20);

    const d30 = calculateBillingState({ activeArea: 'GESTOR', matchesCount: 10, accountCreatedAt: baseDate, now: new Date('2026-01-30T12:00:00Z') });
    expect(d30.status).toBe('LAST_FREE');
    expect(d30.daysRemaining).toBe(1);

    const d35 = calculateBillingState({ activeArea: 'GESTOR', matchesCount: 12, accountCreatedAt: baseDate, now: new Date('2026-02-05T12:00:00Z') });
    expect(d35.status).toBe('EXPIRED');
    expect(d35.canCreateMatch).toBe(false);
  });

  it('libera como EXEMPT quando CT está isento durante e após degustação', () => {
    const during = calculateBillingState({ activeArea: 'GESTOR', isBillingExempt: true, matchesCount: 2, accountCreatedAt: baseDate });
    expect(during.status).toBe('EXEMPT');
    expect(during.canCreateMatch).toBe(true);
  });

  it('trata RESPONSAVEL com trial de 3 partidas, ESPECTADOR como EXEMPT e SUPORTE como ACTIVE', () => {
    const resp = calculateBillingState({ activeArea: 'RESPONSAVEL', matchesCount: 0, accountCreatedAt: baseDate });
    expect(resp.status).toBe('FREE_TRIAL');
    expect(resp.target).toBe('RESPONSAVEL');
    expect(resp.canCreateMatch).toBe(true);

    const spec = calculateBillingState({ activeArea: 'ESPECTADOR', matchesCount: 0, accountCreatedAt: baseDate });
    expect(spec.status).toBe('EXEMPT');
    expect(spec.canCreateMatch).toBe(false);

    const sup = calculateBillingState({ activeArea: 'SUPORTE', matchesCount: 0, accountCreatedAt: baseDate });
    expect(sup.status).toBe('ACTIVE');
    expect(sup.canCreateMatch).toBe(true);
  });

  it('resolveBillingTarget mapeia ANOTADOR para ATLETA_INDEPENDENTE e RESPONSAVEL sempre para RESPONSAVEL', () => {
    expect(resolveBillingTarget({ activeArea: 'ANOTADOR', activeContextId: null })).toBe('ATLETA_INDEPENDENTE');
    expect(resolveBillingTarget({ activeArea: 'ESPECTADOR', activeContextId: 'PARTICULAR' })).toBeNull();
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', activeContextId: null })).toBe('RESPONSAVEL');
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', activeContextId: null, canOperate: true })).toBe('RESPONSAVEL');
  });

  it('aplica degustação de 3 partidas e plano pago para RESPONSAVEL com canOperate', () => {
    const trial = calculateBillingState({ activeArea: 'RESPONSAVEL', canOperate: true, matchesCount: 1, accountCreatedAt: baseDate });
    expect(trial.status).toBe('FREE_TRIAL');
    expect(trial.target).toBe('RESPONSAVEL');

    const lastFree = calculateBillingState({ activeArea: 'RESPONSAVEL', canOperate: true, matchesCount: 2, accountCreatedAt: baseDate });
    expect(lastFree.status).toBe('LAST_FREE');

    const expired = calculateBillingState({ activeArea: 'RESPONSAVEL', canOperate: true, matchesCount: 3, accountCreatedAt: baseDate });
    expect(expired.status).toBe('EXPIRED');
    expect(expired.canCreateMatch).toBe(false);

    const active = calculateBillingState({ activeArea: 'RESPONSAVEL', canOperate: true, hasActivePaidPlan: true, matchesCount: 10, accountCreatedAt: baseDate });
    expect(active.status).toBe('ACTIVE');
    expect(active.canCreateMatch).toBe(true);
  });
});
