import {
  CLOSURE_GRACE_DAYS,
  addBusinessDays,
  computeGraceScheduledFor,
  isUnlinkSlaExpired,
  resolveAccountClosureState,
} from '../account-closure-grace-rules';

describe('resolveAccountClosureState', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  it.each([
    ['inativa => ANONYMIZED', { isActive: false, deletionRequestedAt: null, deletionScheduledFor: null }, 'ANONYMIZED'],
    ['ativa sem pedido => ACTIVE', { isActive: true, deletionRequestedAt: null, deletionScheduledFor: null }, 'ACTIVE'],
    ['em carência futura => GRACE', { isActive: true, deletionRequestedAt: now, deletionScheduledFor: new Date('2027-01-02T12:00:00.000Z') }, 'GRACE'],
    ['carência vencida => EXPIRED_PENDING_ANONYMIZE', { isActive: true, deletionRequestedAt: new Date('2026-12-10T12:00:00.000Z'), deletionScheduledFor: now }, 'EXPIRED_PENDING_ANONYMIZE'],
  ])('%s', (_label, input, expected) => {
    expect(resolveAccountClosureState(input, now)).toBe(expected);
  });
});

describe('computeGraceScheduledFor', () => {
  it('soma exatamente 7 dias ao pedido', () => {
    const start = new Date('2026-12-26T12:00:00.000Z');
    expect(computeGraceScheduledFor(start).toISOString()).toBe('2027-01-02T12:00:00.000Z');
    expect(CLOSURE_GRACE_DAYS).toBe(7);
  });
});

describe('addBusinessDays e isUnlinkSlaExpired', () => {
  it('pula fins de semana ao somar 5 dias úteis a partir de sábado', () => {
    const saturday = new Date('2026-12-26T12:00:00.000Z');
    expect(addBusinessDays(saturday, 5).toISOString()).toBe('2027-01-01T12:00:00.000Z');
  });

  it('detecta SLA expirado quando agora >= slaExpiresAt', () => {
    const sla = new Date('2026-12-30T12:00:00.000Z');
    expect(isUnlinkSlaExpired(sla, new Date('2026-12-29T12:00:00.000Z'))).toBe(false);
    expect(isUnlinkSlaExpired(sla, sla)).toBe(true);
  });
});
