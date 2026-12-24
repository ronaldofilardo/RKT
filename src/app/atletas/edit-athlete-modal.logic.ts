import { RankingType } from '@/lib/ranking/rankingConstants';

export interface RankingEntry {
  category?: string; class?: string; position: number; juvenilePosition?: number;
  rankingDate?: string; classPosition?: number; classRankingDate?: string;
}

export interface RankingState {
  enabled: boolean; category: string; class: string; position: string;
  juvenilePosition: string; rankingDate?: string; classPosition?: string; classRankingDate?: string;
}

export function createEmptyRankingState(): RankingState {
  return {
    enabled: false, category: '', class: '', position: '',
    juvenilePosition: '', rankingDate: '', classPosition: '', classRankingDate: '',
  };
}

export function athleteToRankingsState(rankings: Record<string, RankingEntry> | null | undefined): Record<RankingType, RankingState> {
  const state = {
    ESTADUAL: createEmptyRankingState(), CBT: createEmptyRankingState(), COSAT: createEmptyRankingState(),
    ITF: createEmptyRankingState(), ITF_Juniors: createEmptyRankingState(), ATP: createEmptyRankingState(), WTA: createEmptyRankingState(),
  };
  if (!rankings) return state;
  for (const [type, entry] of Object.entries(rankings)) {
    if (!(type in state)) continue;
    state[type as RankingType] = {
      enabled: true, category: entry.category || '', class: entry.class || '',
      position: String(entry.position || ''), juvenilePosition: entry.juvenilePosition ? String(entry.juvenilePosition) : '',
      rankingDate: entry.rankingDate || '',
      classPosition: entry.classPosition ? String(entry.classPosition) : (entry.class && entry.juvenilePosition ? String(entry.position || '') : ''),
      classRankingDate: entry.classRankingDate || '',
    };
  }
  return state;
}

function resolveJuvenilePosition(s: RankingState): number | undefined {
  if (s.juvenilePosition) return parseInt(s.juvenilePosition, 10);
  if (s.category && s.class && s.position) return parseInt(s.position, 10);
  return undefined;
}

function buildRankingEntry(s: RankingState): RankingEntry | null {
  if (!s.enabled || !(s.position || s.classPosition || s.juvenilePosition)) return null;
  const juvenilePosition = resolveJuvenilePosition(s);
  return {
    position: parseInt(s.position || s.classPosition || '1', 10),
    ...(s.category ? { category: s.category } : {}),
    ...(s.class ? { class: s.class } : {}),
    ...(s.rankingDate ? { rankingDate: s.rankingDate } : {}),
    ...(s.classPosition ? { classPosition: parseInt(s.classPosition, 10) } : {}),
    ...(s.classRankingDate ? { classRankingDate: s.classRankingDate } : {}),
    ...(juvenilePosition !== undefined ? { juvenilePosition } : {}),
  };
}

export function rankingsStateToPayload(state: Record<RankingType, RankingState>): Record<string, RankingEntry> {
  const payload: Record<string, RankingEntry> = {};
  for (const [type, s] of Object.entries(state) as [RankingType, RankingState][]) {
    const entry = buildRankingEntry(s);
    if (entry) payload[type] = entry;
  }
  return payload;
}
