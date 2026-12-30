import {
  computeCycleWindow,
  evaluateAccessGrant,
  resolveMatchCountWindowStart,
} from '@/core/billing/exemption-policy.logic';
import { computeDiscountedValue, describeExemptionPolicy } from '@/core/billing/exemption-summary.logic';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import type { AccessGrantExemptionRecord } from '@/core/billing/exemption-policy.types';

const BASE_GRANT: AccessGrantExemptionRecord = {
  id: 'ex-1', status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: true,
  maxCycles: null, matchesEnabled: false, matchLimit: null, expiresAt: null,
  grantedAt: '2026-01-01T00:00:00.000Z',
};

describe('exemption-policy.logic (2 camadas ortogonais)', () => {
  it('renova ciclos de 30 dias automaticamente em TIME_RENEWING e encerra após maxCycles', () => {
    const day35 = new Date('2026-02-05T00:00:00.000Z');
    const active = evaluateAccessGrant(BASE_GRANT, 0, day35);
    expect(active?.active).toBe(true);
    expect(active?.cycleNumber).toBe(2);

    const capped = evaluateAccessGrant({ ...BASE_GRANT, autoRenew: false, maxCycles: 1 }, 0, day35);
    expect(capped?.active).toBe(false);
    expect(capped?.exhausted).toBe(true);
  });

  it('reinicia a janela de contagem por ciclo de 30 dias no mix Prazo renovável + Partidas (D5=A)', () => {
    const mix: AccessGrantExemptionRecord = { ...BASE_GRANT, matchesEnabled: true, matchLimit: 10 };
    const day35 = new Date('2026-02-05T00:00:00.000Z');
    const windowStart = resolveMatchCountWindowStart(mix, day35);
    const expectedStart = computeCycleWindow(mix.grantedAt, 30, day35).cycleStartAt;

    expect(windowStart.toISOString()).toBe(expectedStart.toISOString());
    expect(evaluateAccessGrant(mix, 9, day35)?.isLastFree).toBe(true);
    const quotaHit = evaluateAccessGrant(mix, 10, day35);
    expect(quotaHit?.active).toBe(false);
    expect(quotaHit?.exhausted).toBe(false);
    expect(quotaHit?.cycleQuotaReached).toBe(true);

    const singlePack: AccessGrantExemptionRecord = { ...mix, timeEnabled: false, autoRenew: false };
    expect(evaluateAccessGrant(singlePack, 10, day35)?.exhausted).toBe(true);
  });

  it('aplica desconto percentual e fixo respeitando piso mínimo de R$ 5,00', () => {
    expect(computeDiscountedValue(100, { id: 'd1', status: 'ACTIVE', discountPercent: 25, discountFixedCents: null, durationCycles: 6, grantedAt: '2026-01-01' })).toBe(75);
    expect(computeDiscountedValue(20, { id: 'd2', status: 'ACTIVE', discountPercent: null, discountFixedCents: 1800, durationCycles: null, grantedAt: '2026-01-01' })).toBe(5);
  });

  it('pula degustação e bloqueia imediatamente quando trialBlockedByExemption=true', () => {
    const now = new Date('2026-01-02T00:00:00.000Z');
    const state = calculateBillingState({
      role: 'ANNOTATOR', activeArea: 'ATLETA', matchesCount: 0,
      accountCreatedAt: '2026-01-01T00:00:00.000Z', trialBlockedByExemption: true, now,
    });
    expect(state.status).toBe('EXPIRED');
    expect(state.canCreateMatch).toBe(false);
  });

  it('gera resumo legível em português para o mix das duas camadas', () => {
    const text = describeExemptionPolicy({
      timeEnabled: true, cycleDays: 30, autoRenew: true, matchesEnabled: true, matchLimit: 10,
      discountEnabled: true, discountPercent: 20, durationCycles: 6,
    });
    expect(text).toContain('10 partidas por ciclo de 30 dias');
    expect(text).toContain('20% de desconto');
    expect(text).toContain('Sem degustação');
  });
});
