import type { PendingPasswordResetItem } from './password-resets.types';

export interface TrainingCenter {
  id: string;
  name: string;
  slug: string;
  status: string;
  cnpj: string | null;
  legalName: string | null;
  phone: string | null;
  email: string | null;
  address: any;
  legalRepName: string | null;
  legalRepCpf: string | null;
  legalRepEmail: string | null;
  legalRepPhone: string | null;
  closureStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  closureRequestedAt?: string | null;
  closureRequestedByUserId?: string | null;
  closureRequestedByName?: string | null;
  closureRequestedByEmail?: string | null;
  closureReason?: string | null;
  closureDecidedAt?: string | null;
  closureDecidedByUserId?: string | null;
}

export interface UserItem {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: string;
  canOperate: boolean;
  isActive: boolean;
  createdAt: string;
  hasPlayer?: boolean;
  hasPlayerCt?: boolean;
}

export interface MembershipItem {
  id: string;
  userId: string;
  kind: string;
  ctId: string | null;
  status: string;
  createdAt: string;
}

export type SuporteTab = 'clubes' | 'gestores' | 'avulsos' | 'financeiro' | 'encerramentos' | 'senhas';
export type { FinanceiroSubtab } from './financeiro/financeiro-types';
export type { PendingPasswordResetItem } from './password-resets.types';
export type SuporteModule = SuporteTab;
export type CtStatusFilter = 'ACTIVE' | 'SUSPENDED' | 'PENDING_CLOSURE' | 'ALL';

export interface UserSearchResult {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: string;
  isActive: boolean;
}

export interface ExternalAthlete {
  id: string;
  name: string;
  club: string | null;
  city: string | null;
  state: string | null;
  gender: string | null;
  age: number | null;
  rankings: unknown;
  createdAt: string;
  createdByName: string | null;
  createdByEmail: string | null;
  createdByClub?: string | null;
}

export interface ExternalClub {
  club: string;
  city: string;
  state: string;
  status: string | null;
  inSystem: boolean;
}

export interface ExternosData {
  athletes: ExternalAthlete[];
  clubs: ExternalClub[];
  totalAthletes: number;
  totalClubs: number;
}

export interface SuporteData {
  clubs: TrainingCenter[];
  users: UserItem[];
  memberships: MembershipItem[];
  externos: ExternosData | null;
  passwordResets?: PendingPasswordResetItem[];
}
