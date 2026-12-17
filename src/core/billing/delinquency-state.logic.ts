import { evaluateDelinquencyStage } from '@/domain/delinquency-rules';
import type { BillingAccountState, BillingTarget } from '@/types/billing';

/** Constrói estado de billing quando a assinatura está inativa ou em atraso (D+0/5/30/60). */
export function buildDelinquencyBillingState(opts: {
  subscriptionStatus?: string | null;
  pastDueSince?: Date | string | null;
  target: BillingTarget | null;
  matchesUsed: number;
  now?: Date;
}): BillingAccountState | null {
  const evalResult = evaluateDelinquencyStage(opts.pastDueSince, opts.now);

  if (opts.subscriptionStatus === 'INACTIVE' || evalResult.isInactive) {
    return {
      status: 'INACTIVE',
      target: opts.target,
      planId: null,
      matchesUsed: opts.matchesUsed,
      matchesLimit: null,
      daysRemaining: null,
      daysLimit: null,
      daysOverdue: evalResult.daysOverdue,
      lateFeeRate: evalResult.lateFeeRate,
      canCreateMatch: false,
      canAddAthletes: false,
      message: 'Sua conta está inativa. Entre em contato com o suporte para reativar a qualquer momento.',
    };
  }

  if (evalResult.stage === 'GRACE_D0_D5' && opts.subscriptionStatus !== 'CANCELED') {
    return {
      status: 'ACTIVE',
      target: opts.target,
      planId: null,
      matchesUsed: opts.matchesUsed,
      matchesLimit: null,
      daysRemaining: null,
      daysLimit: null,
      daysOverdue: evalResult.daysOverdue,
      lateFeeRate: 0,
      canCreateMatch: true,
      canAddAthletes: true,
      message: 'Pagamento pendente em período de carência (até 5 dias). Regularize para evitar suspensão.',
    };
  }

  if (evalResult.isReadOnly || opts.subscriptionStatus === 'PAST_DUE' || opts.subscriptionStatus === 'CANCELED') {
    return {
      status: 'PAST_DUE',
      target: opts.target,
      planId: null,
      matchesUsed: opts.matchesUsed,
      matchesLimit: null,
      daysRemaining: null,
      daysLimit: null,
      daysOverdue: evalResult.daysOverdue,
      lateFeeRate: evalResult.lateFeeRate,
      canCreateMatch: false,
      canAddAthletes: false,
      message: 'Acesso suspenso por pagamento pendente. Regularize para voltar a usar.',
    };
  }

  return null;
}
