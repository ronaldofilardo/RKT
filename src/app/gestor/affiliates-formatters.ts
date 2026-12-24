import type { AffiliateAthleteItem } from './affiliates.types';
import { formatRankingDate } from '@/lib/ranking/format-rankings';

export function formatDominance(dominance?: string | null): string {
  const v = (dominance ?? '').trim().toUpperCase();
  if (v === 'RIGHT' || v === 'DESTRO') return 'Destro';
  if (v === 'LEFT' || v === 'CANHOTO') return 'Canhoto';
  if (v === 'AMBIDEXTRO') return 'Ambidestro';
  return '-';
}

export function formatBackhand(backhand?: string | null): string {
  const v = (backhand ?? '').trim().toUpperCase();
  if (v === 'ONE_HANDED' || v === '1 MÃO' || v === 'UMA_MAO' || v === '1 MAO') return '1 mão';
  if (v === 'TWO_HANDED' || v === '2 MÃOS' || v === 'DUAS_MAOS' || v === '2 MAOS') return '2 mãos';
  return '-';
}

export function formatTechnicalSummary(item: AffiliateAthleteItem): string {
  const dom = formatDominance(item.dominance);
  const bh = formatBackhand(item.backhand);
  const parts: string[] = [];
  if (dom !== '-') parts.push(dom);
  if (bh !== '-') parts.push(bh);
  return parts.length > 0 ? parts.join(' · ') : 'Não informado';
}

export function formatLocation(city?: string | null, state?: string | null): string {
  if (city && state) return `${city} / ${state}`;
  if (city) return city;
  if (state) return state;
  return '-';
}

function readRankingPos(val: Record<string, unknown>): string | number | null {
  const rawPos = val.position ?? val.pos ?? val.ranking ?? null;
  return typeof rawPos === 'number' || typeof rawPos === 'string' ? rawPos : null;
}

function readRankingCat(val: Record<string, unknown>): string | null {
  const rawCat = val.category ?? val.class ?? null;
  if (typeof rawCat === 'string') return rawCat;
  if (typeof rawCat === 'object' && rawCat !== null) {
    const obj = rawCat as { name?: string; label?: string };
    return obj.name || obj.label || null;
  }
  return null;
}

function readRankingDateSuffix(val: Record<string, unknown>): string {
  const rawDate = val.rankingDate ?? val.date ?? null;
  if (typeof rawDate !== 'string' || !rawDate) return '';
  const dt = formatRankingDate(rawDate);
  return dt ? ` em ${dt}` : '';
}

function formatSingleRanking(org: string, val: unknown): string | null {
  const label = org.toUpperCase();
  if (typeof val === 'number' || typeof val === 'string') return `${label}: #${val}`;
  if (typeof val !== 'object' || val === null) return null;
  const obj = val as Record<string, unknown>;
  const pos = readRankingPos(obj);
  const cat = readRankingCat(obj);
  const suffix = readRankingDateSuffix(obj);
  if (pos && cat) return `${label}: #${pos} (${cat})${suffix}`;
  if (pos) return `${label}: #${pos}${suffix}`;
  if (cat) return `${label} (${cat})${suffix}`;
  return null;
}

export function formatRankings(rankings?: Record<string, unknown> | null): string {
  if (!rankings || typeof rankings !== 'object') return '-';
  const items: string[] = [];
  for (const [org, val] of Object.entries(rankings)) {
    const formatted = formatSingleRanking(org, val);
    if (formatted) items.push(formatted);
  }
  return items.length > 0 ? items.join(' · ') : '-';
}
