export const CLOSURE_GRACE_DAYS = 7;
export const UNLINK_SLA_BUSINESS_DAYS = 5;

export type AccountClosureState =
  | 'ACTIVE'
  | 'GRACE'
  | 'EXPIRED_PENDING_ANONYMIZE'
  | 'ANONYMIZED';

export interface ClosureStateInput {
  isActive: boolean;
  deletionRequestedAt: Date | null | undefined;
  deletionScheduledFor: Date | null | undefined;
}

export function resolveAccountClosureState(
  input: ClosureStateInput,
  now: Date = new Date(),
): AccountClosureState {
  if (!input.isActive) return 'ANONYMIZED';
  if (!input.deletionRequestedAt || !input.deletionScheduledFor) return 'ACTIVE';
  return input.deletionScheduledFor.getTime() > now.getTime()
    ? 'GRACE'
    : 'EXPIRED_PENDING_ANONYMIZE';
}

export function computeGraceScheduledFor(requestedAt: Date = new Date()): Date {
  return new Date(requestedAt.getTime() + CLOSURE_GRACE_DAYS * 24 * 60 * 60 * 1000);
}

export function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let remaining = businessDays;
  while (remaining > 0) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return result;
}

export function isUnlinkSlaExpired(slaExpiresAt: Date, now: Date = new Date()): boolean {
  return slaExpiresAt.getTime() <= now.getTime();
}
