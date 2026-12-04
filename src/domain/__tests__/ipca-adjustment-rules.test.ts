import { evaluateNextPriceAdjustment } from '../ipca-adjustment-rules';

describe('ipca-adjustment-rules', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');

  it('retorna NONE quando não há assinatura', () => {
    expect(evaluateNextPriceAdjustment(null, null, now)).toEqual({
      urgency: 'NONE',
      nextAdjustmentAt: null,
      daysUntilAdjustment: null,
    });
  });

  it.each([
    ['2025-12-20T10:00:00.000Z', null, 'URGENT_30D'],
    ['2026-01-10T10:00:00.000Z', null, 'SOON_45D'],
    ['2026-06-01T10:00:00.000Z', null, 'SCHEDULED'],
    ['2025-12-20T10:00:00.000Z', '2026-11-25T10:00:00.000Z', 'NOTIFIED'],
  ] as const)('avalia urgência de reajuste para %s -> %s', (createdAt, notifiedAt, urgency) => {
    const res = evaluateNextPriceAdjustment(createdAt, notifiedAt, now);
    expect(res.urgency).toBe(urgency);
    expect(res.nextAdjustmentAt).not.toBeNull();
  });
});
