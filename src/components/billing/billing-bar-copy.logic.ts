import type { BillingAccountState } from '@/types/billing';
import { resolveBillingNoticePrefix } from './billing-notice-prefix.logic';
import { formatFeeDiscountPill, resolveExemptionBarCopy } from './billing-exemption-bar-copy.logic';
import { POST_TRIAL_SUMMARY_SHORT, TRIAL_RULE_SHORT } from './trial-copy.constants';

export interface BillingBarCopy {
  badgeText: string;
  message: string;
  summary?: string;
  details?: string;
  ctaLabel: string;
  showCta: boolean;
  tone: 'red' | 'amber' | 'info' | 'neutral';
  discountPill: string | null;
}

function resolveExpiredCopy(
  billing: BillingAccountState,
  prefix: string,
  isClubCoach: boolean,
  discountPill: string | null,
): BillingBarCopy {
  const daysLeft = billing.daysSinceTrialEnd != null ? Math.max(0, 30 - billing.daysSinceTrialEnd) : 30;
  if (isClubCoach) {
    return {
      badgeText: 'Somente Consulta',
      message: `${prefix}O período de teste do clube encerrou. Fale com o gestor para assinar e liberar novas partidas.`,
      ctaLabel: 'Assinar Agora', showCta: false, tone: 'red', discountPill,
    };
  }
  const summary = `${prefix}Teste encerrado (${TRIAL_RULE_SHORT}). Restam ${daysLeft} dias para consultar e baixar seus dados.`;
  const details = 'Depois desse prazo, a conta fica pausada por mais 30 dias (60 no total) antes da remoção dos dados pessoais e dos áudios.';
  const message = `${prefix}Teste encerrado (${TRIAL_RULE_SHORT}). Restam ${daysLeft} dias para consultar e baixar seus dados; depois a conta fica pausada por mais 30 dias (60 no total) antes da remoção dos dados pessoais e dos áudios.`;
  return { badgeText: 'Somente Consulta', message, summary, details, ctaLabel: 'Assinar Agora', showCta: true, tone: 'red', discountPill };
}

export function resolveBillingBarCopy(
  billing: BillingAccountState,
  activeArea?: string | null,
): BillingBarCopy {
  const prefix = resolveBillingNoticePrefix(billing);
  const isClubCoach = activeArea === 'TREINADOR_CLUBE';
  const discountPill = formatFeeDiscountPill(billing.activeFeeDiscount);

  const exemptionCopy = resolveExemptionBarCopy(billing, prefix, isClubCoach, discountPill);
  if (exemptionCopy) return exemptionCopy;

  if (billing.status === 'INACTIVE') {
    return {
      badgeText: 'Conta Inativa',
      message: `${prefix}Assinatura cancelada ou inativa. Apenas consulta está disponível.`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'red', discountPill,
    };
  }
  if (billing.status === 'PAST_DUE') {
    return {
      badgeText: 'Pagamento Pendente',
      message: isClubCoach
        ? `${prefix}A assinatura do clube está com pagamento pendente. Fale com o gestor para regularizar.`
        : `${prefix}Assinatura com pagamento pendente. Regularize para liberar novas partidas.`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'red', discountPill,
    };
  }
  if (billing.status === 'EXPIRED') return resolveExpiredCopy(billing, prefix, isClubCoach, discountPill);

  const limit = billing.matchesLimit ?? 3;
  const days = billing.daysRemaining ?? 30;
  if (billing.status === 'LAST_FREE') {
    const summary = `${prefix}Último acesso gratuito (${billing.matchesUsed}/${limit} partidas · ${days} dia(s) restante(s)).`;
    return {
      badgeText: 'Último Acesso Livre',
      message: `${summary} ${POST_TRIAL_SUMMARY_SHORT}`,
      summary,
      details: POST_TRIAL_SUMMARY_SHORT,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'amber', discountPill,
    };
  }

  const trialSummary = `${prefix}Teste gratuito: ${TRIAL_RULE_SHORT} (${billing.matchesUsed}/${limit} partidas · ${days} dias restantes).`;
  return {
    badgeText: `${billing.matchesUsed}/${limit} · ${days}d`,
    message: isClubCoach
      ? `${prefix}Teste do clube: ${billing.matchesUsed}/${limit} partidas ou ${days} dias restantes (o que acontecer primeiro).`
      : `${trialSummary} ${POST_TRIAL_SUMMARY_SHORT}`,
    summary: isClubCoach ? undefined : trialSummary,
    details: isClubCoach ? undefined : POST_TRIAL_SUMMARY_SHORT,
    ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'neutral', discountPill,
  };
}
