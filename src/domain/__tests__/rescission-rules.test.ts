import { calculateAnnualRescissionFee, isIpcaDisagreementExempt } from '../rescission-rules';

describe('rescission-rules', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const notified10DaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

  it('calcula multa de 20% sobre mensalidades restantes no plano anual', () => {
    const res = calculateAnnualRescissionFee({
      cycle: 'YEARLY',
      monthlyEquivalent: 100,
      currentPeriodEnd: in90Days,
      reason: 'MIGRATING',
      reajusteNotifiedAt: null,
      now,
    });
    expect(res).toEqual({ feeAmount: 60, exempt: false, remainingMonths: 3 });
  });

  it('isenta multa apenas quando há reajuste comunicado dentro da janela', () => {
    expect(isIpcaDisagreementExempt(notified10DaysAgo, now)).toBe(true);
    expect(isIpcaDisagreementExempt(null, now)).toBe(false);

    const res = calculateAnnualRescissionFee({
      cycle: 'YEARLY',
      monthlyEquivalent: 100,
      currentPeriodEnd: in90Days,
      reason: 'IPCA_DISAGREEMENT',
      reajusteNotifiedAt: notified10DaysAgo,
      now,
    });
    expect(res).toEqual({ feeAmount: 0, exempt: true, remainingMonths: 0 });
  });

  it('não cobra multa em plano mensal', () => {
    const res = calculateAnnualRescissionFee({
      cycle: 'MONTHLY',
      monthlyEquivalent: 100,
      currentPeriodEnd: in90Days,
      reason: 'NOT_USING',
      reajusteNotifiedAt: null,
      now,
    });
    expect(res).toEqual({ feeAmount: 0, exempt: true, remainingMonths: 0 });
  });
});
