export const RESCISSION_PENALTY_RATE = 0.2;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_MONTH = 30 * MS_PER_DAY;

export type RescissionReason = 'NOT_USING' | 'MIGRATING' | 'IPCA_DISAGREEMENT' | 'OTHER';

/** Verifica se há janela ativa de reajuste IPCA comunicado para isentar multa (A.1 §3.3 / §6.2-a). */
export function isIpcaDisagreementExempt(
  reajusteNotifiedAt: Date | string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!reajusteNotifiedAt) return false;
  const notified = typeof reajusteNotifiedAt === 'string' ? new Date(reajusteNotifiedAt) : reajusteNotifiedAt;
  if (Number.isNaN(notified.getTime())) return false;
  const elapsedDays = (now.getTime() - notified.getTime()) / MS_PER_DAY;
  return elapsedDays >= 0 && elapsedDays <= 60;
}

/** Calcula multa rescisória de 20% sobre mensalidades restantes do plano anual (A.1 §6.1). */
export function calculateAnnualRescissionFee(opts: {
  cycle: 'MONTHLY' | 'YEARLY' | string | null | undefined;
  monthlyEquivalent: number;
  currentPeriodEnd: Date | string | null | undefined;
  reason: RescissionReason;
  reajusteNotifiedAt: Date | string | null | undefined;
  now?: Date;
}): { feeAmount: number; exempt: boolean; remainingMonths: number } {
  const now = opts.now ?? new Date();
  if (opts.cycle !== 'YEARLY' || opts.monthlyEquivalent <= 0) {
    return { feeAmount: 0, exempt: true, remainingMonths: 0 };
  }
  if (opts.reason === 'IPCA_DISAGREEMENT' && isIpcaDisagreementExempt(opts.reajusteNotifiedAt, now)) {
    return { feeAmount: 0, exempt: true, remainingMonths: 0 };
  }
  const endMs = opts.currentPeriodEnd ? new Date(opts.currentPeriodEnd).getTime() : now.getTime();
  const rawMonths = Math.max(0, Math.ceil((endMs - now.getTime()) / MS_PER_MONTH));
  const remainingMonths = Math.min(12, rawMonths);
  const feeAmount = Math.round(remainingMonths * opts.monthlyEquivalent * RESCISSION_PENALTY_RATE * 100) / 100;
  return { feeAmount, exempt: feeAmount === 0, remainingMonths };
}
