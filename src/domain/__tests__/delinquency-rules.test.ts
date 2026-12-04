import { evaluateDelinquencyStage, computeReactivationAmount } from '../delinquency-rules';

describe('delinquency-rules', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  it.each([
    [null, 'NONE', false, false, 0],
    [daysAgo(0), 'GRACE_D0_D5', false, false, 0],
    [daysAgo(4), 'GRACE_D0_D5', false, false, 0],
    [daysAgo(5), 'READ_ONLY_D5_D30', true, false, 0],
    [daysAgo(29), 'READ_ONLY_D5_D30', true, false, 0],
    [daysAgo(30), 'CANCELED_D30_D60', true, false, 0.1],
    [daysAgo(59), 'CANCELED_D30_D60', true, false, 0.1],
    [daysAgo(60), 'INACTIVE_D60_PLUS', true, true, 0.1],
  ] as const)('avalia estágio para %p -> %s', (pastDueSince, stage, isReadOnly, isInactive, lateFeeRate) => {
    const result = evaluateDelinquencyStage(pastDueSince, now);
    expect(result.stage).toBe(stage);
    expect(result.isReadOnly).toBe(isReadOnly);
    expect(result.isInactive).toBe(isInactive);
    expect(result.lateFeeRate).toBe(lateFeeRate);
  });

  it('aplica multa de 10% na reativação entre D+30 e D+60', () => {
    const res = computeReactivationAmount(100, daysAgo(35), now);
    expect(res).toEqual({ baseAmount: 100, lateFee: 10, totalAmount: 110, lateFeeApplied: true });
  });

  it('não aplica multa na reativação até D+29', () => {
    const res = computeReactivationAmount(100, daysAgo(15), now);
    expect(res).toEqual({ baseAmount: 100, lateFee: 0, totalAmount: 100, lateFeeApplied: false });
  });
});
