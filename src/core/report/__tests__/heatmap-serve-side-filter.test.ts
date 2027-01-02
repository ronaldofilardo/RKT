import {
  EMPTY_HEATMAP_FILTER,
  filterHeatmapSpots,
  hasActiveHeatmapFilter,
  isServeHeatmapPointType,
} from '../heatmap-filter.logic';
import type { HeatmapSpot } from '../heatmap-stats.logic';

const spots: HeatmapSpot[] = [
  { x: 60, y: 30, side: 'receiver', courtScope: 'target', courtSide: 'deuce', pointType: 'ACE' },
  { x: 40, y: 30, side: 'receiver', courtScope: 'target', courtSide: 'ad', pointType: 'ACE' },
  { x: 50, y: 80, side: 'receiver', courtScope: 'target', courtSide: 'ad', pointType: 'WINNER' },
];

describe('heatmap-serve-side-filter', () => {
  it('identifica apenas ACE, FAULT_FIRST e DOUBLE_FAULT como tipos de saque', () => {
    expect(isServeHeatmapPointType('ACE')).toBe(true);
    expect(isServeHeatmapPointType('FAULT_FIRST')).toBe(true);
    expect(isServeHeatmapPointType('DOUBLE_FAULT')).toBe(true);
    expect(isServeHeatmapPointType('WINNER')).toBe(false);
    expect(isServeHeatmapPointType(null)).toBe(false);
  });

  it('filtra por serveCourtSide e contabiliza como filtro ativo', () => {
    const filter = { ...EMPTY_HEATMAP_FILTER, pointType: 'ACE', serveCourtSide: 'ad' as const };
    expect(hasActiveHeatmapFilter(filter)).toBe(true);
    expect(filterHeatmapSpots(spots, filter)).toEqual([spots[1]]);

    const deuceFilter = { ...EMPTY_HEATMAP_FILTER, pointType: 'ACE', serveCourtSide: 'deuce' as const };
    expect(filterHeatmapSpots(spots, deuceFilter)).toEqual([spots[0]]);
  });
});
