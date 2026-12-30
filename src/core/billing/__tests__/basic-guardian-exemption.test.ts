import { calculateBillingState } from '../quota-engine.logic';
import { evaluateAccessGrant } from '../exemption-policy.logic';
import { isOperationalExemptionBilling } from '../exemption-policy.types';

const NOW = new Date('2026-12-30T12:00:00Z');

describe('Política de isenção para Responsável Conta Básica', () => {
  it('não libera anotação para Conta Básica com isenção legada sem grantedPlanTier (D4=A)', () => {
    const evalRes = evaluateAccessGrant(
      {
        id: 'ex-1', status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: false,
        maxCycles: 1, matchesEnabled: false, matchLimit: null, expiresAt: null,
        grantedPlanTier: null, grantedAt: new Date('2026-12-25T12:00:00Z'),
      },
      0,
      NOW,
    );
    const state = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, hasActivePaidPlan: false,
      accessExemption: evalRes, matchesCount: 0, accountCreatedAt: NOW, now: NOW,
    });
    expect(state.canCreateMatch).toBe(false);
    expect(state.planId).toBeNull();
    expect(state.message).toContain('Conta gratuita de Responsável Legal');
  });

  it('libera anotação com planId RESPONSAVEL_PRO quando concedido na Camada 1', () => {
    const evalRes = evaluateAccessGrant(
      {
        id: 'ex-2', status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: false,
        maxCycles: 2, matchesEnabled: false, matchLimit: null, expiresAt: null,
        grantedPlanTier: 'RESPONSAVEL_PRO', grantedAt: new Date('2026-12-25T12:00:00Z'),
      },
      0,
      NOW,
    );
    const state = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, hasActivePaidPlan: false,
      accessExemption: evalRes, matchesCount: 0, accountCreatedAt: NOW, now: NOW,
    });
    expect(state.status).toBe('EXEMPT');
    expect(state.canCreateMatch).toBe(true);
    expect(state.planId).toBe('RESPONSAVEL_PRO');
    expect(isOperationalExemptionBilling(state)).toBe(true);
  });

  it('mantém isOperationalExemptionBilling ativo na última partida (LAST_FREE) do plano FAMILY', () => {
    const evalRes = evaluateAccessGrant(
      {
        id: 'ex-3', status: 'ACTIVE', timeEnabled: false, cycleDays: 30, autoRenew: false,
        maxCycles: null, matchesEnabled: true, matchLimit: 5, expiresAt: null,
        grantedPlanTier: 'FAMILY', grantedAt: new Date('2026-12-25T12:00:00Z'),
      },
      4,
      NOW,
    );
    const state = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, hasActivePaidPlan: false,
      accessExemption: evalRes, matchesCount: 4, accountCreatedAt: NOW, now: NOW,
    });
    expect(state.status).toBe('LAST_FREE');
    expect(state.planId).toBe('FAMILY');
    expect(state.canCreateMatch).toBe(true);
    expect(isOperationalExemptionBilling(state)).toBe(true);
  });

  it('retorna automaticamente para Conta Básica gratuita quando a isenção expira', () => {
    const state = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, hasActivePaidPlan: false,
      accessExemption: null, trialBlockedByExemption: true,
      matchesCount: 5, accountCreatedAt: NOW, now: NOW,
    });
    expect(state.status).toBe('EXEMPT');
    expect(state.canCreateMatch).toBe(false);
    expect(isOperationalExemptionBilling(state)).toBe(false);
  });
});
