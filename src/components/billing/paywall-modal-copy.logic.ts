import type { BillingStatus } from '@/types/billing';
import { POST_TRIAL_SUMMARY_SHORT, TRIAL_RULE_SHORT } from './trial-copy.constants';

export interface PaywallModalCopy {
  title: string;
  subtitle: string;
  cancelLabel: string;
  confirmLabel: string;
}

const TRIAL_COPY: PaywallModalCopy = {
  title: 'Escolha o seu plano',
  subtitle: `Período de teste gratuito: ${TRIAL_RULE_SHORT}. ${POST_TRIAL_SUMMARY_SHORT}`,
  cancelLabel: 'Continuar no teste gratuito',
  confirmLabel: 'Assinar plano escolhido',
};

const DELINQUENT_COPY: PaywallModalCopy = {
  title: 'Regularize sua assinatura',
  subtitle: 'Seu histórico e estatísticas estão seguros. Escolha um plano abaixo para reativar todos os recursos:',
  cancelLabel: 'Continuar em somente consulta',
  confirmLabel: 'Assinar e Reativar',
};

const EXPIRED_COPY: PaywallModalCopy = {
  title: 'Teste Gratuito Finalizado',
  subtitle: `Seu período de teste (${TRIAL_RULE_SHORT}) terminou. ${POST_TRIAL_SUMMARY_SHORT}`,
  cancelLabel: 'Continuar em somente consulta',
  confirmLabel: 'Assinar e Desbloquear',
};

export function resolvePaywallModalCopy(status: BillingStatus): PaywallModalCopy {
  if (status === 'FREE_TRIAL' || status === 'LAST_FREE') return TRIAL_COPY;
  if (status === 'PAST_DUE' || status === 'INACTIVE') return DELINQUENT_COPY;
  return EXPIRED_COPY;
}
