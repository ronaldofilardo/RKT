import { evaluateDelinquencyStage } from './delinquency-rules';

export type ClosureOrigin = 'REQUESTED' | 'NON_PAYMENT_CLOSED' | 'NON_PAYMENT_PAST_DUE';
export type ClosureEntityKind = 'CLUB' | 'PERSONAL_COACH';
export type ImpactedUserEffect = 'ACCESS_BLOCKED' | 'PERSONAL_ACCOUNT_KEPT' | 'READ_ONLY_MODE';

export interface ClosureClassificationInput {
  closureStatus?: string | null;
  isUserActive?: boolean;
  subscriptionStatus?: string | null;
  rescissionReason?: string | null;
  pastDueSince?: Date | string | null;
  now?: Date;
}

function classifyPastDueStage(subscriptionStatus?: string | null, pastDueSince?: Date | string | null, now?: Date): ClosureOrigin | null {
  if (subscriptionStatus !== 'PAST_DUE' && pastDueSince == null) return null;
  const { stage } = evaluateDelinquencyStage(pastDueSince, now);
  if (stage === 'GRACE_D0_D5') return null;
  if (stage === 'CANCELED_D30_D60' || stage === 'INACTIVE_D60_PLUS') return 'NON_PAYMENT_CLOSED';
  if (stage === 'READ_ONLY_D5_D30' || subscriptionStatus === 'PAST_DUE') return 'NON_PAYMENT_PAST_DUE';
  return null;
}

/**
 * Classifica se uma conta está encerrada por solicitação, por falta de pagamento
 * ou em atraso recente (modo consulta D+5..D+29).
 */
export function classifySubscriptionClosureOrigin(input: ClosureClassificationInput): ClosureOrigin | null {
  const { closureStatus, isUserActive, subscriptionStatus, rescissionReason, pastDueSince, now } = input;
  if (closureStatus === 'APPROVED' || isUserActive === false || (subscriptionStatus === 'CANCELED' && Boolean(rescissionReason))) {
    return 'REQUESTED';
  }
  if (subscriptionStatus === 'ACTIVE') return null;
  if (subscriptionStatus === 'INACTIVE' || (subscriptionStatus === 'CANCELED' && !rescissionReason)) {
    return 'NON_PAYMENT_CLOSED';
  }
  return classifyPastDueStage(subscriptionStatus, pastDueSince, now);
}
