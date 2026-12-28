import type { CourtScope } from './court-zone-scope.logic';
import type { HeatmapSpot } from './heatmap-stats.logic';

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
