import type { BillingStatus } from '@/types/billing';

export interface PaywallModalCopy {
  title: string;
  subtitle: string;
  cancelLabel: string;
  confirmLabel: string;
}

const TRIAL_COPY: PaywallModalCopy = {
  title: 'Escolha o seu plano',
  subtitle: 'Compare os planos indicados para o seu perfil e assine quando quiser.',
  cancelLabel: 'Continuar na degustação',
  confirmLabel: 'Assinar plano escolhido',
};

const DELINQUENT_COPY: PaywallModalCopy = {
  title: 'Regularize sua assinatura',
  subtitle: 'Seu histórico e estatísticas estão seguros. Escolha um plano abaixo para reativar todos os recursos:',
  cancelLabel: 'Continuar no Modo Consulta',
  confirmLabel: 'Assinar e Reativar',
};

const EXPIRED_COPY: PaywallModalCopy = {
  title: 'Modo Consulta: Degustação Finalizada',
  subtitle: 'Seu histórico e estatísticas estão seguros. Para criar novas partidas e gerenciar atletas, escolha o seu plano abaixo:',
  cancelLabel: 'Continuar no Modo Consulta',
  confirmLabel: 'Assinar e Desbloquear',
};

export function resolvePaywallModalCopy(status: BillingStatus): PaywallModalCopy {
  if (status === 'FREE_TRIAL' || status === 'LAST_FREE') return TRIAL_COPY;
  if (status === 'PAST_DUE' || status === 'INACTIVE') return DELINQUENT_COPY;
  return EXPIRED_COPY;
}
