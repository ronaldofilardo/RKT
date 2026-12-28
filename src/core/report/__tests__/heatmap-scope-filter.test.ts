import {
  countByCourtScope,
  EMPTY_HEATMAP_FILTER,
  filterHeatmapSpots,
  hasActiveHeatmapFilter,
} from '../heatmap-filter.logic';
import type { HeatmapSpot } from '../heatmap-stats.logic';

const spots: HeatmapSpot[] = [
  { x: 20, y: 30, side: 'receiver', courtScope: 'target', pointType: 'WINNER' },
  { x: 50, y: 40, side: 'server', courtScope: 'own', pointType: 'DOUBLE_FAULT' },
  { x: 80, y: 90, side: 'server', courtScope: 'target', pointType: 'WINNER' },
];

describe('heatmap-filter.logic — courtScope (quadra alvo vs própria)', () => {
  it('countByCourtScope separa target e own', () => {
    expect(countByCourtScope(spots)).toEqual({ target: 2, own: 1 });
  });

  it('filtra por courtScope e marca filtro como ativo', () => {
    const onlyTarget = { ...EMPTY_HEATMAP_FILTER, courtScope: 'target' as const };
    const onlyOwn = { ...EMPTY_HEATMAP_FILTER, courtScope: 'own' as const };

    expect(hasActiveHeatmapFilter(onlyTarget)).toBe(true);
    expect(filterHeatmapSpots(spots, onlyTarget)).toHaveLength(2);
    expect(filterHeatmapSpots(spots, onlyOwn)).toEqual([spots[1]]);
  });
});
