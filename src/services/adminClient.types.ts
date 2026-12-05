import type { AdminUserAccessStatus } from './admin-user-access-status.logic';

/** Tipos retornados pelas rotas de administração. */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  cpf?: string;
  role: string;
  profile?: string;
  club: string | null;
  isActive?: boolean;
  billingExempt?: boolean;
  isGuardian?: boolean;
  hasParticularCoach?: boolean;
  accessStatus?: AdminUserAccessStatus;
  accessStatusDetail?: string | null;
  createdAt: string;
}

export interface AdminClubBillingState {
  status: 'FREE_TRIAL' | 'LAST_FREE' | 'EXPIRED' | 'ACTIVE' | 'PAST_DUE' | 'EXEMPT';
  /** Dias de trial restantes (somente em FREE_TRIAL / LAST_FREE). */
  daysRemaining: number | null;
  /** Dias em atraso desde o vencimento (somente em PAST_DUE). */
  daysOverdue: number | null;
  /** ISO date — início da inadimplência. */
  pastDueSince: string | null;
  planTier: string | null;
  cycle: 'MONTHLY' | 'YEARLY' | null;
  /** ISO date — fim do período atual de assinatura. */
  currentPeriodEnd: string | null;
}

export interface AdminClub {
  id: string;
  name: string;
  slug: string;
  status?: string;
  billingExempt?: boolean;
  cnpj?: string | null;
  legalName?: string | null;
  email?: string | null;
  phone?: string | null;
  /** Situação financeira calculada no servidor. Ausente se billing não carregado. */
  billingState?: AdminClubBillingState;
}

export interface AdminUserListResponse {
  data?: { users?: AdminUser[] };
  users?: AdminUser[];
}
