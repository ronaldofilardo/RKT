/**
 * Tipos para o Painel do Gestor.
 */

export interface MeResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    cpf: string;
    mustChangePassword: boolean;
  };
  memberships: Array<{ kind: string; ctId: string | null; status: string }>;
  ctStatus: 'ACTIVE' | 'SUSPENDED' | null;
  ctClosureStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  activeContextId?: string | null;
  availableContexts?: import('@/lib/auth-client-login').SessionContextOption[];
  billing?: import('@/types/billing').BillingAccountState;
}

export interface CoachItem {
  id: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'ENDED';
  endedAt?: string | null;
  user: {
    id: string;
    name: string;
    cpf: string;
    email: string;
    createdAt: string;
    mustChangePassword: boolean;
  };
  canInsertAthletes: boolean;
}

export interface AthleteItem {
  clubStatus?: string;
  status?: string;
  endedAt?: string | Date | null;
  player: {
    id: string;
    name: string;
    nickname?: string | null;
    cpf: string;
    email: string | null;
    birthDate: string | null;
    createdAt?: string | Date | null;
    age?: number | null;
    cpfLast2?: string | null;
    gender: string;
    dominance: string | null;
    backhand?: string | null;
    city?: string | null;
    state?: string | null;
    rankings?: Record<string, any> | null;
    guardianGate?: string | null;
    isConsented?: boolean;
    guardianStatus?: 'ACTIVE' | 'PASSWORD_PENDING' | 'NO_ACCOUNT';
    guardianName?: string | null;
    guardianCpf?: string | null;
    guardianPhone?: string | null;
    guardianRelationship?: string | null;
    user: { id: string; name: string; cpf: string; email: string; mustChangePassword: boolean } | null;
  };
}

export type { ClubMatchItem } from './types-matches';

export interface PendingRequestItem {
  id: string;
  playerId: string;
  playerName: string;
  birthDate: string | null;
  age?: number | null;
  gender?: string | null;
  relation: string;
  isSelfRequest?: boolean;
  guardianName: string;
  guardianEmail?: string | null;
  consents: { DATA: boolean; BROADCAST: boolean; STATS: boolean };
  requestedAt: string;
}

export type GestorTab = 'coaches' | 'athletes' | 'affiliates' | 'matches' | 'club' | 'solicitacoes' | 'help';
export type MemberType = 'TREINADOR' | 'ATLETA';

/** Sub-abas da aba Clube no painel do Gestor. */
export type ClubSubTab = 'dados' | 'meus-dados' | 'financeiro' | 'autorizacoes';

/** Sub-abas da aba Atletas no painel do Gestor. */
export type AthletesSubTab = 'meus-atletas' | 'avulsos' | 'geral' | 'solicitacoes';
