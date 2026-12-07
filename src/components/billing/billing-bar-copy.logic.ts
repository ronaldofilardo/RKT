import type { BillingAccountState } from '@/types/billing';

export interface BillingBarCopy {
  badgeText: string;
  message: string;
  ctaLabel: string;
  showCta: boolean;
  tone: 'red' | 'amber' | 'neutral';
}

function resolveNoticePrefix(billing: BillingAccountState): string {
  const name = billing.linkedEntityName ? ` ${billing.linkedEntityName}` : '';
  switch (billing.linkedEntityNotice) {
    case 'CLUB_CLOSED':
      return `O clube${name} encerrou a conta. Você está em degustação na sua conta pessoal — assine um plano privado para continuar. `;
    case 'CLUB_SUSPENDED':
      return `O clube${name} está suspenso. Você está na sua conta pessoal. `;
    case 'CLUB_EXPIRED':
      return `O plano do clube${name} expirou. `;
    case 'COACH_CANCELED':
      return `O treinador particular${name} cancelou o plano. Você está na sua conta pessoal. `;
    case 'COACH_EXPIRED':
      return `O plano do treinador particular${name} expirou. Você está na sua conta pessoal. `;
    default:
      return '';
  }
}

export function resolveBillingBarCopy(
  billing: BillingAccountState,
  activeArea?: string | null,
): BillingBarCopy {
  const prefix = resolveNoticePrefix(billing);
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

  if (billing.status === 'EXPIRED') {
    return {
      badgeText: 'Modo Consulta',
      message: isClubCoach
        ? `${prefix}A degustação do clube encerrou. Fale com o gestor para assinar e liberar novas partidas.`
        : billing.target === 'TREINADOR_PARTICULAR'
          ? `${prefix}Sua franquia gratuita de treinador particular encerrou. Assine para continuar criando partidas.`
          : `${prefix}Degustação encerrada. Você pode consultar partidas finalizadas ou assinar um plano pessoal.`,
      ctaLabel: 'Assinar Agora',
      showCta: !isClubCoach,
      tone: 'red',
    };
  }

  if (billing.status === 'LAST_FREE') {
    return {
      badgeText: 'Último Acesso Livre',
      message: billing.target === 'TREINADOR_PARTICULAR'
        ? `${prefix}Você está na última partida gratuita como treinador particular. Ao concluir, a conta migra para modo consulta.`
        : `${prefix}Você está na última partida livre. Ao concluir, novas criações serão restritas a assinantes.`,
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
        : `${prefix}Degustação Academia: restam ${billing.daysRemaining} de 30 dias. Contrate a qualquer momento; após o prazo, a conta migra para modo consulta.`,
      ctaLabel: 'Ver Planos',
      showCta: !isClubCoach,
      tone: 'neutral',
    };
  }

  const limit = billing.matchesLimit ?? 3;
  const targetLabel = billing.target === 'TREINADOR_PARTICULAR' ? 'Treinador Particular' : 'gratuita';
  return {
    badgeText: `${billing.matchesUsed}/${limit} partidas`,
    message: `${prefix}Franquia ${targetLabel}: ${billing.matchesUsed} de ${limit} usadas. Ao final, a conta migra para modo consulta.`,
    ctaLabel: 'Ver Planos',
    showCta: !isClubCoach,
    tone: 'neutral',
  };
}
