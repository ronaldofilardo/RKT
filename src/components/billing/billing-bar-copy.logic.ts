import type { BillingAccountState } from '@/types/billing';
import { resolveBillingNoticePrefix } from './billing-notice-prefix.logic';

export interface BillingBarCopy {
  badgeText: string;
  message: string;
  ctaLabel: string;
  showCta: boolean;
  tone: 'red' | 'amber' | 'neutral';
}

function resolveExpiredCopy(billing: BillingAccountState, prefix: string, isClubCoach: boolean): BillingBarCopy {
  const milestone = billing.trialNoticeMilestone ? ` (${billing.trialNoticeMilestone})` : '';
  const daysHint = billing.daysSinceTrialEnd != null
    ? ` Restam ${Math.max(0, 30 - billing.daysSinceTrialEnd)} dias de modo consulta com exportação gratuita; depois, carência fria até D+60 e anonimização com descarte de áudios.`
    : ' Você tem 30 dias em modo consulta com exportação gratuita; depois, carência fria até D+60 e anonimização com descarte de áudios.';
  const message = isClubCoach
    ? `${prefix}A degustação do clube encerrou. Fale com o gestor para assinar e liberar novas partidas.`
    : billing.target === 'TREINADOR_PARTICULAR'
      ? `${prefix}Franquia de treinador particular encerrada.${daysHint}`
      : `${prefix}Degustação encerrada.${daysHint}`;
  return { badgeText: `Modo Consulta${milestone}`, message, ctaLabel: 'Assinar Agora', showCta: !isClubCoach, tone: 'red' };
}

export function resolveBillingBarCopy(
  billing: BillingAccountState,
  activeArea?: string | null,
): BillingBarCopy {
  const prefix = resolveBillingNoticePrefix(billing);
  const isClubCoach = activeArea === 'TREINADOR_CLUBE';

  if (billing.status === 'INACTIVE') {
    return {
      badgeText: 'Conta Inativa',
      message: `${prefix}Assinatura cancelada ou inativa. Apenas consulta está disponível.`,
      ctaLabel: 'Ver Planos',
      showCta: !isClubCoach,
      tone: 'red',
    };
  }

  if (billing.status === 'PAST_DUE') {
    return {
      badgeText: 'Pagamento Pendente',
      message: isClubCoach
        ? `${prefix}A assinatura do clube está com pagamento pendente. Fale com o gestor para regularizar.`
        : `${prefix}Assinatura com pagamento pendente ou cancelada. Regularize para liberar novas criações.`,
      ctaLabel: 'Ver Planos',
      showCta: !isClubCoach,
      tone: 'red',
    };
  }

  if (billing.status === 'EXPIRED') return resolveExpiredCopy(billing, prefix, isClubCoach);

  if (billing.status === 'LAST_FREE') {
    const isCtDays = billing.daysRemaining !== null;
    const message = isCtDays
      ? `${prefix}Último dia de degustação gratuita. Após o prazo: 30 dias em modo consulta (exportação gratuita), carência fria até D+60 e anonimização com descarte de áudios.`
      : billing.target === 'TREINADOR_PARTICULAR'
        ? `${prefix}Última partida gratuita de treinador particular. Após as 3 partidas: 30 dias em modo consulta, carência fria até D+60 e anonimização com descarte de áudios.`
        : `${prefix}Última partida livre. Após as 3 partidas: 30 dias em modo consulta (exportação gratuita), carência fria até D+60 e anonimização com descarte de áudios.`;
    return {
      badgeText: isCtDays ? 'Último Dia de Teste' : 'Último Acesso Livre',
      message,
      ctaLabel: 'Ver Planos',
      showCta: !isClubCoach,
      tone: 'amber',
    };
  }

  if (billing.daysRemaining !== null) {
    return {
      badgeText: `${billing.daysRemaining} dias de teste`,
      message: isClubCoach
        ? `${prefix}Degustação do clube: restam ${billing.daysRemaining} de 30 dias.`
        : `${prefix}Degustação: restam ${billing.daysRemaining} de 30 dias. Após esse prazo: 30 dias em modo consulta (exportação gratuita), carência fria até D+60 e anonimização com descarte de áudios.`,
      ctaLabel: 'Ver Planos',
      showCta: !isClubCoach,
      tone: 'neutral',
    };
  }

  const limit = billing.matchesLimit ?? 3;
  const targetLabel = billing.target === 'TREINADOR_PARTICULAR' ? 'Treinador Particular' : 'gratuita';
  return {
    badgeText: `${billing.matchesUsed}/${limit} partidas`,
    message: `${prefix}Franquia ${targetLabel}: ${billing.matchesUsed} de ${limit} usadas. Após as ${limit} partidas: 30 dias em modo consulta (exportação gratuita), carência fria até D+60 e anonimização com descarte de áudios.`,
    ctaLabel: 'Ver Planos',
    showCta: !isClubCoach,
    tone: 'neutral',
  };
}
