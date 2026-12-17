import type { BillingAccountState } from '@/types/billing';

export function resolveBillingNoticePrefix(billing: BillingAccountState): string {
  const name = billing.linkedEntityName ? ` ${billing.linkedEntityName}` : '';
  switch (billing.linkedEntityNotice) {
    case 'CLUB_CLOSED':
      return `O clube${name} encerrou a conta. Você está em degustação na sua conta pessoal — assine um plano privado para continuar. `;
    case 'CLUB_SUSPENDED':
      return `O clube${name} está suspenso. Você está na sua conta pessoal. `;
    case 'CLUB_EXPIRED':
      return `O plano do clube${name} expirou. Você está na sua conta pessoal. `;
    case 'COACH_CANCELED':
      return `O treinador particular${name} cancelou o plano. Você está na sua conta pessoal. `;
    case 'COACH_EXPIRED':
      return `O plano do treinador particular${name} expirou. Você está na sua conta pessoal. `;
    default:
      return '';
  }
}
