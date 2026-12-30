import { evaluateAccessGrant } from '../exemption-policy.logic';
import { describeExemptionPolicy } from '../exemption-summary.logic';
import { GrantExemptionSchema } from '@/schemas/billing-exemption';
import type { AccessGrantExemptionRecord } from '../exemption-policy.types';

const AND_60D_30M: AccessGrantExemptionRecord = {
  id: 'ex-and', status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: false,
  maxCycles: 2, matchesEnabled: true, matchLimit: 30, combineMode: 'AND',
  expiresAt: null, grantedAt: '2026-01-01T00:00:00.000Z',
};

describe('Combinador E (AND) vs OU (OR) na Camada 1', () => {
  it('modo E mantém acesso quando partidas esgotam antes do prazo (dia 10, 30/30)', () => {
    const res = evaluateAccessGrant(AND_60D_30M, 30, new Date('2026-01-11T00:00:00.000Z'));
    expect(res?.active).toBe(true);
    expect(res?.exhausted).toBe(false);
    expect(res?.daysRemaining).toBe(50);
    expect(res?.matchesLimit).toBeNull();
    expect(res?.isLastFree).toBe(false);
  });

  it('modo E marca isLastFree no último dia quando partidas já acabaram (dia 59, 30/30)', () => {
    const res = evaluateAccessGrant(AND_60D_30M, 30, new Date('2026-03-01T00:00:00.000Z'));
    expect(res?.active).toBe(true);
    expect(res?.daysRemaining).toBe(1);
    expect(res?.isLastFree).toBe(true);
  });

  it('modo E mantém acesso após o prazo quando ainda restam partidas (dia 65, 18/30)', () => {
    const res = evaluateAccessGrant(AND_60D_30M, 18, new Date('2026-03-07T00:00:00.000Z'));
    expect(res?.active).toBe(true);
    expect(res?.exhausted).toBe(false);
    expect(res?.daysRemaining).toBeNull();
    expect(res?.matchesLimit).toBe(30);
    expect(res?.isLastFree).toBe(false);
  });

  it('modo E marca isLastFree na última partida quando o prazo já terminou (dia 65, 29/30)', () => {
    const res = evaluateAccessGrant(AND_60D_30M, 29, new Date('2026-03-07T00:00:00.000Z'));
    expect(res?.active).toBe(true);
    expect(res?.isLastFree).toBe(true);
  });

  it('modo E encerra definitivamente somente quando prazo E partidas terminam (dia 65, 30/30)', () => {
    const res = evaluateAccessGrant(AND_60D_30M, 30, new Date('2026-03-07T00:00:00.000Z'));
    expect(res?.active).toBe(false);
    expect(res?.exhausted).toBe(true);
  });

  it('modo OU com 2 ciclos não-renováveis exibe daysRemaining total (60d no dia 1)', () => {
    const or60 = { ...AND_60D_30M, combineMode: 'OR' as const };
    const res = evaluateAccessGrant(or60, 0, new Date('2026-01-01T00:00:00.000Z'));
    expect(res?.active).toBe(true);
    expect(res?.daysRemaining).toBe(60);
  });

  it('resumo reflete 60 dias E/OU 30 partidas corretamente', () => {
    const andText = describeExemptionPolicy({
      timeEnabled: true, cycleDays: 30, autoRenew: false, maxCycles: 2,
      matchesEnabled: true, matchLimit: 30, combineMode: 'AND',
    });
    const orText = describeExemptionPolicy({
      timeEnabled: true, cycleDays: 30, autoRenew: false, maxCycles: 2,
      matchesEnabled: true, matchLimit: 30, combineMode: 'OR',
    });
    expect(andText).toContain('60 dias');
    expect(andText).toContain('E 30 partidas');
    expect(orText).toContain('60 dias OU 30 partidas');
  });

  it('Zod rejeita combineMode AND com autoRenew true (D1=A)', () => {
    const parsed = GrantExemptionSchema.safeParse({
      targetType: 'USER',
      targetId: 'u-1',
      reasonCode: 'COURTESY',
      accessGrant: {
        timeEnabled: true, cycleDays: 30, autoRenew: true, maxCycles: 2,
        matchesEnabled: true, matchLimit: 30, combineMode: 'AND',
      },
    });
    expect(parsed.success).toBe(false);
  });
});
