import type { BillingStatus } from '@/types/billing';

export interface PaywallModalCopy {
  title: string;
  subtitle: string;
  cancelLabel: string;
  confirmLabel: string;
}

const TRIAL_COPY: PaywallModalCopy = {
  title: 'Escolha o seu plano',
  subtitle: 'Após o fim da degustação (3 partidas ou 30 dias na academia): 30 dias em modo consulta com exportação gratuita, carência fria até D+60 e anonimização dos dados civis com descarte de áudios.',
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
  subtitle: 'Você tem 30 dias em modo consulta (com exportação gratuita). Sem assinatura, de D+30 a D+60 a conta fica em carência fria e depois ocorre anonimização irreversível dos dados civis e descarte de áudios.',
  cancelLabel: 'Continuar no Modo Consulta',
  confirmLabel: 'Assinar e Desbloquear',
};

export function resolvePaywallModalCopy(status: BillingStatus): PaywallModalCopy {
  if (status === 'FREE_TRIAL' || status === 'LAST_FREE') return TRIAL_COPY;
  if (status === 'PAST_DUE' || status === 'INACTIVE') return DELINQUENT_COPY;
  return EXPIRED_COPY;
}
