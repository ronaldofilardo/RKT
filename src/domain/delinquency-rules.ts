export const DELINQUENCY_GRACE_DAYS = 5;
export const DELINQUENCY_RESCISSION_DAYS = 30;
export const DELINQUENCY_INACTIVE_DAYS = 60;
export const DELINQUENCY_LATE_FEE_RATE = 0.1;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type DelinquencyStage =
  | 'NONE'
  | 'GRACE_D0_D5'
  | 'READ_ONLY_D5_D30'
  | 'CANCELED_D30_D60'
  | 'INACTIVE_D60_PLUS';

export interface DelinquencyEvaluation {
  stage: DelinquencyStage;
  daysOverdue: number;
  isReadOnly: boolean;
  isInactive: boolean;
  lateFeeRate: number;
}

/** Avalia o estágio de inadimplência (D+0/D+5/D+30/D+60) sem cron a partir de pastDueSince. */
export function evaluateDelinquencyStage(
  pastDueSince: Date | string | null | undefined,
  now: Date = new Date(),
): DelinquencyEvaluation {
  if (!pastDueSince) {
    return { stage: 'NONE', daysOverdue: 0, isReadOnly: false, isInactive: false, lateFeeRate: 0 };
  }
  const parsed = typeof pastDueSince === 'string' ? new Date(pastDueSince) : pastDueSince;
  if (Number.isNaN(parsed.getTime())) {
    return { stage: 'NONE', daysOverdue: 0, isReadOnly: false, isInactive: false, lateFeeRate: 0 };
  }
  const daysOverdue = Math.max(0, Math.floor((now.getTime() - parsed.getTime()) / MS_PER_DAY));
  if (daysOverdue < DELINQUENCY_GRACE_DAYS) {
    return { stage: 'GRACE_D0_D5', daysOverdue, isReadOnly: false, isInactive: false, lateFeeRate: 0 };
  }
  if (daysOverdue < DELINQUENCY_RESCISSION_DAYS) {
    return { stage: 'READ_ONLY_D5_D30', daysOverdue, isReadOnly: true, isInactive: false, lateFeeRate: 0 };
  }
  if (daysOverdue < DELINQUENCY_INACTIVE_DAYS) {
    return { stage: 'CANCELED_D30_D60', daysOverdue, isReadOnly: true, isInactive: false, lateFeeRate: DELINQUENCY_LATE_FEE_RATE };
  }
  return { stage: 'INACTIVE_D60_PLUS', daysOverdue, isReadOnly: true, isInactive: true, lateFeeRate: DELINQUENCY_LATE_FEE_RATE };
}

/** Calcula valor de reativação com multa de 10% após D+30 (A.1 cl. 6.3). */
export function computeReactivationAmount(
  overdueAmount: number,
  pastDueSince: Date | string | null | undefined,
  now: Date = new Date(),
): { baseAmount: number; lateFee: number; totalAmount: number; lateFeeApplied: boolean } {
  const { lateFeeRate } = evaluateDelinquencyStage(pastDueSince, now);
  const baseAmount = Math.max(0, Math.round(overdueAmount * 100) / 100);
  const lateFee = Math.round(baseAmount * lateFeeRate * 100) / 100;
  return { baseAmount, lateFee, totalAmount: Math.round((baseAmount + lateFee) * 100) / 100, lateFeeApplied: lateFeeRate > 0 };
}
