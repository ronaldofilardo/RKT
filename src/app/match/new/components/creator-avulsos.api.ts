import type { Athlete } from '@/app/match/new/types';

export async function fetchCreatorAvulsosList(): Promise<Athlete[]> {
  const res = await fetch('/api/players?scope=avulsos&limit=50', { credentials: 'include' });
  if (!res.ok) return [];
  const data = await res.json().catch(() => null);
  const rows = data?.data?.players ?? data?.players;
  return Array.isArray(rows) ? rows : [];
}
