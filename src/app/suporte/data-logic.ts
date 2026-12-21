/**
 * Lógica de busca de dados para o Painel do Suporte (propaga erros HTTP reais).
 */

import type { TrainingCenter, UserItem, MembershipItem } from './types';

async function fetchItems<T>(url: string, errorMessage: string): Promise<T[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(errorMessage);
  const data = await res.json();
  return data.items || [];
}

export function fetchClubs(): Promise<TrainingCenter[]> {
  return fetchItems<TrainingCenter>('/api/training-centers', 'Falha ao carregar academias');
}

export function fetchUsers(): Promise<UserItem[]> {
  return fetchItems<UserItem>('/api/users', 'Falha ao carregar usuários');
}

export function fetchMemberships(): Promise<MembershipItem[]> {
  return fetchItems<MembershipItem>('/api/memberships', 'Falha ao carregar vínculos');
}
