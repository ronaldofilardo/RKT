import {
  countByPointType,
  EMPTY_HEATMAP_FILTER,
  extractAvailableDetails,
  filterHeatmapSpots,
  hasActiveHeatmapFilter,
} from '../heatmap-filter.logic';
import type { HeatmapSpot } from '../heatmap-stats.logic';

const spots: HeatmapSpot[] = [
  { x: 20, y: 30, side: 'receiver', courtScope: 'target', pointType: 'WINNER', situacao: 'fundo', golpe: 'fh', direcao: 'cruzada', efeito: 'topspin' },
  { x: 50, y: 40, side: 'receiver', courtScope: 'target', pointType: 'ACE', situacao: 'saque', golpe: 'saque', direcao: 'aberto', efeito: 'slice' },
  { x: 80, y: 90, side: 'server', courtScope: 'own', pointType: 'UNFORCED_ERROR', situacao: 'fundo', golpe: 'bh', direcao: 'paralela' },
  { x: 30, y: 50, side: 'receiver', courtScope: 'target', pointType: 'WINNER', situacao: 'rede', golpe: 'vfh', direcao: 'cruzada' },
];

describe('heatmap-filter.logic', () => {
  it('EMPTY_HEATMAP_FILTER não filtra e hasActiveHeatmapFilter retorna false', () => {
    expect(hasActiveHeatmapFilter(EMPTY_HEATMAP_FILTER)).toBe(false);
    expect(filterHeatmapSpots(spots, EMPTY_HEATMAP_FILTER)).toHaveLength(4);
  });

  it('filtra por pointType e detalhes combinados', () => {
    const byType = filterHeatmapSpots(spots, { ...EMPTY_HEATMAP_FILTER, pointType: 'WINNER' });
    expect(byType).toHaveLength(2);

    const combined = { ...EMPTY_HEATMAP_FILTER, pointType: 'WINNER', golpe: 'vfh', direcao: 'cruzada' };
    expect(hasActiveHeatmapFilter(combined)).toBe(true);
    expect(filterHeatmapSpots(spots, combined)).toEqual([spots[3]]);
  });

  it('countByPointType agrupa contagens por tipo de ponto', () => {
    expect(countByPointType(spots)).toEqual({ WINNER: 2, ACE: 1, UNFORCED_ERROR: 1 });
  });

  it('extractAvailableDetails retorna opções únicas e ordenadas presentes nos spots', () => {
    expect(extractAvailableDetails(spots)).toEqual({
      situacao: ['fundo', 'rede', 'saque'],
      golpe: ['bh', 'fh', 'saque', 'vfh'],
      direcao: ['aberto', 'cruzada', 'paralela'],
      efeito: ['slice', 'topspin'],
    });
  });
});
