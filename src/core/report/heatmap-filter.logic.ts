import type { CourtScope } from './court-zone-scope.logic';
import type { HeatmapSpot } from './heatmap-stats.logic';

export type HeatmapScopeFilterValue = 'all' | CourtScope;

export interface HeatmapFilter {
  pointType: string | null;
  courtScope: HeatmapScopeFilterValue;
  situacao: string | null;
  golpe: string | null;
  direcao: string | null;
  efeito: string | null;
}

export const EMPTY_HEATMAP_FILTER: HeatmapFilter = {
  pointType: null,
  courtScope: 'all',
  situacao: null,
  golpe: null,
  direcao: null,
  efeito: null,
};

export type HeatmapDetailKey = 'situacao' | 'golpe' | 'direcao' | 'efeito';

export interface AvailableHeatmapDetails {
  situacao: string[];
  golpe: string[];
  direcao: string[];
  efeito: string[];
}

export function hasActiveHeatmapFilter(filter: HeatmapFilter): boolean {
  return Boolean(
    filter.pointType ||
    filter.courtScope !== 'all' ||
    filter.situacao ||
    filter.golpe ||
    filter.direcao ||
    filter.efeito,
  );
}

const matchesKey = (spotVal: string | undefined, filterVal: string | null): boolean =>
  filterVal === null || spotVal === filterVal;

export function filterHeatmapSpots(spots: HeatmapSpot[], filter: HeatmapFilter): HeatmapSpot[] {
  return spots.filter(
    (s) =>
      matchesKey(s.pointType, filter.pointType) &&
      (filter.courtScope === 'all' || s.courtScope === filter.courtScope) &&
      matchesKey(s.situacao, filter.situacao) &&
      matchesKey(s.golpe, filter.golpe) &&
      matchesKey(s.direcao, filter.direcao) &&
      matchesKey(s.efeito, filter.efeito),
  );
}

export function countByPointType(spots: HeatmapSpot[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of spots) {
    counts[s.pointType] = (counts[s.pointType] ?? 0) + 1;
  }
  return counts;
}

export function sortPointTypesByCount(
  counts: Record<string, number>,
  labelOf: (key: string) => string,
): string[] {
  return Object.keys(counts).sort(
    (a, b) => counts[b] - counts[a] || labelOf(a).localeCompare(labelOf(b), 'pt-BR'),
  );
}

export function countByCourtScope(spots: HeatmapSpot[]): Record<CourtScope, number> {
  const counts: Record<CourtScope, number> = { target: 0, own: 0 };
  for (const s of spots) {
    counts[s.courtScope] += 1;
  }
  return counts;
}

const uniqueSorted = (spots: HeatmapSpot[], key: HeatmapDetailKey): string[] => {
  const values = spots.map((s) => s[key]).filter((v): v is string => Boolean(v));
  return Array.from(new Set(values)).sort();
};

export function extractAvailableDetails(spots: HeatmapSpot[]): AvailableHeatmapDetails {
  return {
    situacao: uniqueSorted(spots, 'situacao'),
    golpe: uniqueSorted(spots, 'golpe'),
    direcao: uniqueSorted(spots, 'direcao'),
    efeito: uniqueSorted(spots, 'efeito'),
  };
}
