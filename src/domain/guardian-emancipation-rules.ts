const ADULT_AGE = 18;
export const EMANCIPATION_NOTICE_DAYS = 30;
export const RETENTION_YEARS_AFTER_MAJORITY = 5;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type MinorLifecycleStatus = 'ACTIVE' | 'NOTICE_30D' | 'EMANCIPATED';

export interface MinorLifecycleEvaluation {
  status: MinorLifecycleStatus;
  daysUntilMajority: number | null;
  adultOn: string | null;
}

/** Calcula o timestamp UTC exato em que o atleta completa 18 anos. */
export function getAdultOnUtcMs(birthDate: Date | string | null | undefined): number | null {
  if (!birthDate) return null;
  const parsed = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(
    parsed.getUTCFullYear() + ADULT_AGE,
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  );
}

/** Avalia o ciclo de vida do menor: ativo, em aviso de 30 dias ou emancipado (B.3 cl. 7). */
export function evaluateMinorLifecycle(
  birthDate: Date | string | null | undefined,
  now: Date = new Date(),
): MinorLifecycleEvaluation {
  const adultOnMs = getAdultOnUtcMs(birthDate);
  if (adultOnMs === null) {
    return { status: 'ACTIVE', daysUntilMajority: null, adultOn: null };
  }

  const adultOn = new Date(adultOnMs).toISOString();
  const diffMs = adultOnMs - now.getTime();
  if (diffMs <= 0) {
    return { status: 'EMANCIPATED', daysUntilMajority: 0, adultOn };
  }

  const daysUntilMajority = Math.ceil(diffMs / MS_PER_DAY);
  if (daysUntilMajority <= EMANCIPATION_NOTICE_DAYS) {
    return { status: 'NOTICE_30D', daysUntilMajority, adultOn };
  }

  return { status: 'ACTIVE', daysUntilMajority, adultOn };
}

/** Calcula data limite de retenção LGPD do menor: 18 anos + 5 anos prescricionais (A.1 §7.4). */
export function computeMinorRetentionExpiresAt(
  birthDate: Date | string | null | undefined,
): Date | null {
  if (!birthDate) return null;
  const parsed = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(
    parsed.getUTCFullYear() + ADULT_AGE + RETENTION_YEARS_AFTER_MAJORITY,
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  ));
}
