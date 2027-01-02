import type { CourtScope } from './court-zone-scope.logic';
import type { HeatmapSpot } from './heatmap-stats.logic';

export type HeatmapScopeFilterValue = 'all' | CourtScope;
export type HeatmapServeSideFilterValue = 'all' | 'deuce' | 'ad';

export const SERVE_HEATMAP_POINT_TYPES = new Set(['ACE', 'FAULT_FIRST', 'DOUBLE_FAULT']);

export function isServeHeatmapPointType(pointType: string | null): boolean {
  return pointType !== null && SERVE_HEATMAP_POINT_TYPES.has(pointType);
}

export interface HeatmapFilter {
  pointType: string | null;
  courtScope: HeatmapScopeFilterValue;
  serveCourtSide: HeatmapServeSideFilterValue;
  situacao: string | null;
  golpe: string | null;
  direcao: string | null;
  efeito: string | null;
}

export const EMPTY_HEATMAP_FILTER: HeatmapFilter = {
  pointType: null,
  courtScope: 'all',
  serveCourtSide: 'all',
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
    filter.serveCourtSide !== 'all' ||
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
      (filter.serveCourtSide === 'all' || s.courtSide === filter.serveCourtSide) &&
      matchesKey(s.situacao, filter.situacao) &&
      matchesKey(s.golpe, filter.golpe) &&
      matchesKey(s.direcao, filter.direcao) &&
      matchesKey(s.efeito, filter.efeito),
  );
}

export { countByCourtScope, countByPointType, sortPointTypesByCount } from './heatmap-counts.logic';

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
