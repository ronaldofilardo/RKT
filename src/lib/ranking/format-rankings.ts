import { RANKING_TYPE_LABELS, RankingType } from './rankingConstants';

export interface RankingEntryLike {
  position?: number | null;
  category?: string | null;
  class?: string | null;
  juvenilePosition?: number | null;
  rankingDate?: string | null;
  classPosition?: number | null;
  classRankingDate?: string | null;
}

/** Formata data YYYY-MM-DD em "DD mmm AA" (ex: "17 nov 26"). */
export function formatRankingDate(val: string | null | undefined): string | null {
  if (!val) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(val);
  if (!m) return val;
  const [, y, mo, d] = m;
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const monthIdx = parseInt(mo, 10) - 1;
  const monthName = months[monthIdx] || mo;
  const shortYear = y.length === 4 ? y.slice(2) : y;
  return `${parseInt(d, 10)} ${monthName} ${shortYear}`;
}

function formatSingleRanking(type: string, entry: RankingEntryLike | null | undefined): string | null {
  if (!entry || typeof entry !== 'object') return null;
  const label = RANKING_TYPE_LABELS[type as RankingType] || type;
  const posPart = typeof entry.position === 'number' ? ` #${entry.position}` : '';
  const metaParts = [entry.category, entry.class].filter((v): v is string => Boolean(v));
  const metaPart = metaParts.length > 0 ? ` (${metaParts.join(' ')})` : '';
  const juvenilePart = entry.juvenilePosition ? ` · JJ #${entry.juvenilePosition}` : '';
  const dt = entry.rankingDate ? formatRankingDate(entry.rankingDate) : null;
  const datePart = dt ? ` em ${dt}` : '';
  return `${label}${posPart}${metaPart}${juvenilePart}${datePart}`;
}

/** Formata os rankings de um atleta em rótulos curtos (ex.: "CBT #5 (17-18) em 17 nov 26"). */
export function formatRankings(
  rankings: Record<string, RankingEntryLike> | null | undefined,
): string[] | null {
  if (!rankings || typeof rankings !== 'object' || Object.keys(rankings).length === 0) return null;
  const items = Object.entries(rankings)
    .map(([type, entry]) => formatSingleRanking(type, entry))
    .filter((v): v is string => Boolean(v));
  return items.length > 0 ? items : null;
}
