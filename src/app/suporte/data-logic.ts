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

const MAX_USER_PAGES = 25;

export async function fetchUsers(): Promise<UserItem[]> {
  const all: UserItem[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_USER_PAGES; page += 1) {
    const url: string = cursor ? `/api/users?cursor=${encodeURIComponent(cursor)}` : '/api/users';
    const res: Response = await fetch(url);
    if (!res.ok) throw new Error('Falha ao carregar usuários');
    const data = (await res.json()) as { items?: UserItem[]; nextCursor?: string | null };
    if (Array.isArray(data.items)) all.push(...data.items);
    cursor = typeof data.nextCursor === 'string' && data.nextCursor ? data.nextCursor : null;
    if (!cursor) break;
  }
  return all;
}

export function fetchMemberships(): Promise<MembershipItem[]> {
  return fetchItems<MembershipItem>('/api/memberships', 'Falha ao carregar vínculos');
}
