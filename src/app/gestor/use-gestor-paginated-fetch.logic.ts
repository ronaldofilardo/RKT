import { extractErrorMessage } from '@/lib/error-parser';
import type { AthleteItem, ClubMatchItem } from './types';
import type { ClubStatusFilter } from './status-filter-tabs';
import type { AffiliateAthleteItem } from './affiliates.types';

export type GestorTabKey = 'coaches' | 'athletes' | 'matches' | 'affiliates' | 'requests' | 'unlinkRequests';
export type GestorLoadingTabs = Record<GestorTabKey, boolean>;
export type GestorErrorTabs = Record<GestorTabKey, string | null>;

export const INITIAL_LOADING_TABS: GestorLoadingTabs = {
  coaches: false,
  athletes: false,
  matches: false,
  affiliates: false,
  requests: false,
  unlinkRequests: false,
};

export const INITIAL_ERROR_TABS: GestorErrorTabs = {
  coaches: null,
  athletes: null,
  matches: null,
  affiliates: null,
  requests: null,
  unlinkRequests: null,
};

export function mergeUniqueById<T extends { id: string }>(prev: T[], next: T[]): T[] {
  const seen = new Set(prev.map((item) => item.id));
  return [...prev, ...next.filter((item) => !seen.has(item.id))];
}

export async function readResponseError(res: Response, fallback: string): Promise<string> {
  try {
    const payload = await res.json();
    return extractErrorMessage(payload, fallback);
  } catch {
    return fallback;
  }
}

export type FetchMatchesResult =
  | { ok: true; items: ClubMatchItem[]; externalItems: ClubMatchItem[]; total: number; hasMore: boolean; nextOffset: number | null }
  | { ok: false; error: string };

export async function fetchMatchesPage(offset: number, limit = 30): Promise<FetchMatchesResult> {
  const res = await fetch(`/api/gestor/matches?limit=${limit}&offset=${offset}`, { cache: 'no-store' });
  if (!res.ok) return { ok: false, error: await readResponseError(res, 'Não foi possível carregar as partidas. Tente novamente.') };
  const body = await res.json();
  return {
    ok: true,
    items: body.items || [],
    externalItems: body.externalItems || [],
    total: typeof body.total === 'number' ? body.total : (body.items || []).length,
    hasMore: Boolean(body.hasMore),
    nextOffset: typeof body.nextOffset === 'number' ? body.nextOffset : null,
  };
}

export type FetchAffiliatesResult =
  | { ok: true; items: AffiliateAthleteItem[]; hasMore: boolean; nextOffset: number | null }
  | { ok: false; error: string };

export async function fetchAffiliatesPage(offset: number, limit = 50): Promise<FetchAffiliatesResult> {
  const res = await fetch(`/api/gestor/affiliates?limit=${limit}&offset=${offset}`, { cache: 'no-store' });
  if (!res.ok) return { ok: false, error: await readResponseError(res, 'Não foi possível carregar os atletas gerais. Tente novamente.') };
  const body = await res.json();
  return {
    ok: true,
    items: body.items || [],
    hasMore: Boolean(body.hasMore),
    nextOffset: typeof body.nextOffset === 'number' ? body.nextOffset : null,
  };
}

export type FetchAthletesResult =
  | { ok: true; items: AthleteItem[]; hasMore: boolean; nextOffset: number | null }
  | { ok: false; error: string };

export async function fetchAthletesPage(status: ClubStatusFilter, offset: number, limit = 50): Promise<FetchAthletesResult> {
  const res = await fetch(`/api/gestor/athletes?status=${status}&limit=${limit}&offset=${offset}`, { cache: 'no-store' });
  if (!res.ok) return { ok: false, error: await readResponseError(res, 'Não foi possível carregar os atletas do clube. Tente novamente.') };
  const body = await res.json();
  return {
    ok: true,
    items: body.items || [],
    hasMore: Boolean(body.hasMore),
    nextOffset: typeof body.nextOffset === 'number' ? body.nextOffset : null,
  };
}
