import { digitsOnly, normalizeSearchText } from '@/lib/validators/postel';
import type { FinancialUserItem } from './financeiro-types';

export type FinancialUserFilterStatus =
  | 'TODOS'
  | 'ACTIVE'
  | 'FREE_TRIAL'
  | 'EXEMPT'
  | 'EXEMPTION_EXPIRED'
  | 'BASIC_GUARDIAN'
  | 'EXPIRED'
  | 'PAST_DUE'
  | 'CLOSED';

export type FinancialUserProfileFilter = 'TODOS' | 'GESTOR' | 'TREINADOR' | 'ATLETA' | 'RESPONSAVEL' | 'ANOTADOR';

export const FILTER_OPTIONS: Array<{ key: FinancialUserFilterStatus; label: string }> = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'ACTIVE', label: 'Ativos' },
  { key: 'FREE_TRIAL', label: 'Degustação' },
  { key: 'EXEMPT', label: 'Isentos' },
  { key: 'EXEMPTION_EXPIRED', label: 'Isenção vencida' },
  { key: 'BASIC_GUARDIAN', label: 'Conta Básica' },
  { key: 'EXPIRED', label: 'Restritos' },
  { key: 'PAST_DUE', label: 'Em Atraso' },
  { key: 'CLOSED', label: 'Encerradas' },
];

const STATUS_GROUPS: Record<Exclude<FinancialUserFilterStatus, 'TODOS'>, string[]> = {
  ACTIVE: ['ACTIVE'],
  FREE_TRIAL: ['FREE_TRIAL', 'LAST_FREE', 'TRIAL'],
  EXEMPT: ['EXEMPT'],
  EXEMPTION_EXPIRED: ['EXEMPTION_EXPIRED'],
  BASIC_GUARDIAN: ['BASIC_GUARDIAN'],
  EXPIRED: ['EXPIRED'],
  PAST_DUE: ['PAST_DUE'],
  CLOSED: ['CLOSED', 'CANCELED', 'INACTIVE'],
};

function matchesProfile(profiles: string[], filter: FinancialUserProfileFilter): boolean {
  if (filter === 'TODOS') return true;
  if (filter === 'GESTOR') return profiles.includes('Gestor');
  if (filter === 'TREINADOR') return profiles.some((p) => p.startsWith('Treinador'));
  if (filter === 'ATLETA') return profiles.some((p) => p.startsWith('Atleta'));
  if (filter === 'RESPONSAVEL') return profiles.includes('Responsável');
  return profiles.includes('Anotador');
}

export function matchesFinancialUserFilter(
  user: FinancialUserItem,
  search: string,
  statusFilter: FinancialUserFilterStatus,
  profileFilter: FinancialUserProfileFilter = 'TODOS',
): boolean {
  const term = normalizeSearchText(search);
  const termDigits = digitsOnly(search);
  const profiles = user.profiles ?? [];
  const matchSearch =
    term === '' ||
    normalizeSearchText(user.name).includes(term) ||
    normalizeSearchText(user.email).includes(term) ||
    (termDigits.length > 0 && digitsOnly(user.cpf ?? '').includes(termDigits)) ||
    profiles.some((p) => normalizeSearchText(p).includes(term));
  if (!matchSearch || !matchesProfile(profiles, profileFilter)) return false;
  if (statusFilter === 'TODOS') return true;
  return STATUS_GROUPS[statusFilter].includes(user.status);
}

