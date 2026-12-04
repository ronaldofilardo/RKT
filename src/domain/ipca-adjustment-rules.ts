export const IPCA_NOTICE_DAYS = 30;
export const IPCA_WARN_DAYS = 45;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type AdjustmentUrgency = 'NONE' | 'SCHEDULED' | 'SOON_45D' | 'URGENT_30D' | 'NOTIFIED';

export interface AdjustmentEvaluation {
  urgency: AdjustmentUrgency;
  nextAdjustmentAt: string | null;
  daysUntilAdjustment: number | null;
}

/** Calcula o próximo aniversário anual da assinatura para aviso manual de reajuste IPCA (sem cron). */
export function evaluateNextPriceAdjustment(
  subscriptionCreatedAt: Date | string | null | undefined,
  reajusteNotifiedAt: Date | string | null | undefined,
  now: Date = new Date(),
): AdjustmentEvaluation {
  if (!subscriptionCreatedAt) {
    return { urgency: 'NONE', nextAdjustmentAt: null, daysUntilAdjustment: null };
  }
  const created = typeof subscriptionCreatedAt === 'string' ? new Date(subscriptionCreatedAt) : subscriptionCreatedAt;
  if (Number.isNaN(created.getTime())) {
    return { urgency: 'NONE', nextAdjustmentAt: null, daysUntilAdjustment: null };
  }

  let nextMs = Date.UTC(now.getUTCFullYear(), created.getUTCMonth(), created.getUTCDate());
  if (nextMs <= now.getTime()) {
    nextMs = Date.UTC(now.getUTCFullYear() + 1, created.getUTCMonth(), created.getUTCDate());
  }

  const daysUntilAdjustment = Math.max(0, Math.ceil((nextMs - now.getTime()) / MS_PER_DAY));
  const nextAdjustmentAt = new Date(nextMs).toISOString();

  if (reajusteNotifiedAt) {
    const notified = typeof reajusteNotifiedAt === 'string' ? new Date(reajusteNotifiedAt) : reajusteNotifiedAt;
    if (!Number.isNaN(notified.getTime()) && now.getTime() - notified.getTime() <= 60 * MS_PER_DAY) {
      return { urgency: 'NOTIFIED', nextAdjustmentAt, daysUntilAdjustment };
    }
  }

  const urgency: AdjustmentUrgency =
    daysUntilAdjustment <= IPCA_NOTICE_DAYS ? 'URGENT_30D' : daysUntilAdjustment <= IPCA_WARN_DAYS ? 'SOON_45D' : 'SCHEDULED';
  return { urgency, nextAdjustmentAt, daysUntilAdjustment };
}
