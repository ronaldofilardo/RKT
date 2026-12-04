import {
  computeMinorRetentionExpiresAt,
  evaluateMinorLifecycle,
} from '../guardian-emancipation-rules';

describe('guardian-emancipation-rules', () => {
  const now = new Date('2026-12-02T12:00:00Z');

  it('retorna ACTIVE quando faltam mais de 30 dias para os 18 anos', () => {
    const res = evaluateMinorLifecycle('2009-06-01', now);
    expect(res.status).toBe('ACTIVE');
    expect(res.daysUntilMajority).toBeGreaterThan(30);
  });

  it('retorna NOTICE_30D quando faltam 30 dias ou menos para os 18 anos', () => {
    const res = evaluateMinorLifecycle('2008-12-20', now);
    expect(res.status).toBe('NOTICE_30D');
    expect(res.daysUntilMajority).toBeLessThanOrEqual(30);
    expect(res.daysUntilMajority).toBeGreaterThan(0);
  });

  it('retorna EMANCIPATED quando já completou 18 anos', () => {
    const res = evaluateMinorLifecycle('2008-12-01', now);
    expect(res.status).toBe('EMANCIPATED');
    expect(res.daysUntilMajority).toBe(0);
  });

  it('retorna ACTIVE quando data de nascimento é nula', () => {
    expect(evaluateMinorLifecycle(null, now)).toEqual({
      status: 'ACTIVE',
      daysUntilMajority: null,
      adultOn: null,
    });
  });

  it('calcula retenção LGPD de 18 + 5 anos a partir do nascimento', () => {
    const res = computeMinorRetentionExpiresAt('2008-12-01');
    expect(res?.toISOString()).toBe('2031-12-01T00:00:00.000Z');
    expect(computeMinorRetentionExpiresAt(null)).toBeNull();
  });
});
