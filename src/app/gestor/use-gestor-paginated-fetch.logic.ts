import type { ClubMatchItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';

export type GestorTabKey = 'coaches' | 'athletes' | 'matches' | 'affiliates' | 'requests';
export type GestorLoadingTabs = Record<GestorTabKey, boolean>;

export const INITIAL_LOADING_TABS: GestorLoadingTabs = {
  coaches: false,
  athletes: false,
  matches: false,
  affiliates: false,
  requests: false,
};

export function mergeUniqueById<T extends { id: string }>(prev: T[], next: T[]): T[] {
  const seen = new Set(prev.map((item) => item.id));
  return [...prev, ...next.filter((item) => !seen.has(item.id))];
}

export async function fetchMatchesPage(offset: number, limit = 30): Promise<{
  items: ClubMatchItem[];
  externalItems: ClubMatchItem[];
  total: number;
  hasMore: boolean;
  nextOffset: number | null;
} | null> {
  const res = await fetch(`/api/gestor/matches?limit=${limit}&offset=${offset}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const d = await res.json();
  return {
    items: d.items || [],
    externalItems: d.externalItems || [],
    total: typeof d.total === 'number' ? d.total : (d.items || []).length,
    hasMore: Boolean(d.hasMore),
    nextOffset: typeof d.nextOffset === 'number' ? d.nextOffset : null,
  };
}

export async function fetchAffiliatesPage(offset: number, limit = 50): Promise<{
  items: AffiliateAthleteItem[];
  hasMore: boolean;
  nextOffset: number | null;
} | null> {
  const res = await fetch(`/api/gestor/affiliates?limit=${limit}&offset=${offset}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const d = await res.json();
  return {
    items: d.items || [],
    hasMore: Boolean(d.hasMore),
    nextOffset: typeof d.nextOffset === 'number' ? d.nextOffset : null,
  };
}
