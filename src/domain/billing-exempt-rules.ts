export const BILLING_EXEMPT_NOTICE_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Calcula a data em que a isenção administrativa expira (30 dias após a notificação, A.1 cl. 11.2). */
export function computeBillingExemptRevocationDate(now: Date = new Date()): Date {
  return new Date(now.getTime() + BILLING_EXEMPT_NOTICE_DAYS * MS_PER_DAY);
}

/** Retorna true se o CT está isento ou ainda dentro da janela de aviso prévio de 30 dias. */
export function isCtBillingExemptActive(
  ct: { billingExempt: boolean; billingExemptRevokedAt?: Date | string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!ct) return false;
  if (ct.billingExempt) return true;
  if (!ct.billingExemptRevokedAt) return false;

  const revokedAt = typeof ct.billingExemptRevokedAt === 'string'
    ? new Date(ct.billingExemptRevokedAt)
    : ct.billingExemptRevokedAt;

  if (Number.isNaN(revokedAt.getTime())) return false;
  return now.getTime() < revokedAt.getTime();
}
