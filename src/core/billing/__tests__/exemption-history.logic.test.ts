import {
  formatExemptionHistorySummary,
  resolveEffectiveExemptionStatus,
  SUPERSEDED_REVOKE_REASON,
  type ExemptionHistorySourceRecord,
} from '../exemption-history.logic';

const NOW = new Date('2026-12-30T12:00:00.000Z');

function makeRecord(overrides: Partial<ExemptionHistorySourceRecord> = {}): ExemptionHistorySourceRecord {
  return {
    id: 'ex-1',
    layer: 'ACCESS_GRANT',
    status: 'ACTIVE',
    timeEnabled: true,
    cycleDays: 30,
    autoRenew: false,
    maxCycles: 2,
    matchesEnabled: true,
    matchLimit: 30,
    combineMode: 'AND',
    expiresAt: null,
    grantedPlanTier: 'FAMILY',
    matchesUsedAtClose: null,
    discountPercent: null,
    discountFixedCents: null,
    durationCycles: null,
    reasonCode: 'COURTESY',
    notes: null,
    grantedAt: new Date('2026-12-20T12:00:00.000Z'),
    revokedAt: null,
    revokeMode: null,
    revokeReason: null,
    ...overrides,
  };
}

describe('exemption-history.logic', () => {
  test.each([
    ['ACTIVE', {}, 'ACTIVE'],
    ['ENDING_CYCLE', { revokeMode: 'END_OF_CYCLE', autoRenew: false, maxCycles: 1 }, 'ENDING_CYCLE'],
    ['EXPIRED_PENDING', { combineMode: 'OR', maxCycles: 1, grantedAt: new Date('2026-10-01T00:00:00.000Z') }, 'EXPIRED_PENDING'],
    ['EXHAUSTED', { status: 'EXHAUSTED' }, 'EXHAUSTED'],
    ['REVOKED manual', { status: 'REVOKED', revokeReason: 'Cancelado a pedido' }, 'REVOKED'],
    ['SUPERSEDED', { status: 'REVOKED', revokeReason: SUPERSEDED_REVOKE_REASON }, 'SUPERSEDED'],
  ])('resolveEffectiveExemptionStatus classifica %s corretamente', (_label, overrides, expected) => {
    const result = resolveEffectiveExemptionStatus(makeRecord(overrides), NOW);
    expect(result).toBe(expected);
  });

  it('formata resumo de Camada 1 com combinador AND sem sufixo redundante', () => {
    const summary = formatExemptionHistorySummary(makeRecord());
    expect(summary).toContain('60 dias');
    expect(summary).toContain('E 30 partidas');
    expect(summary).not.toContain('Sem degustação após encerramento');
  });

  it('formata resumo de Camada 2 (desconto percentual)', () => {
    const summary = formatExemptionHistorySummary(makeRecord({
      layer: 'FEE_DISCOUNT',
      timeEnabled: false,
      matchesEnabled: false,
      discountPercent: 25,
      durationCycles: 3,
    }));
    expect(summary).toContain('25% de desconto');
    expect(summary).toContain('3 fatura(s)');
  });
});
