import type { HeatmapDetailKey } from '@/core/report/heatmap-filter.logic';

export const POINT_TYPE_LABELS: Record<string, string> = {
  ACE: 'Ace',
  DOUBLE_FAULT: 'Dupla Falta',
  WINNER: 'Winner',
  FORCED_ERROR: 'Erro Forçado',
  UNFORCED_ERROR: 'Erro Não Forçado',
  FAULT_FIRST: '1ª Falta',
  FAULT_SECOND: '2ª Falta',
};

export const SITUACAO_LABELS: Record<string, string> = {
  saque: 'Saque',
  devolucao: 'Devolução',
  fundo: 'Fundo',
  rede: 'Rede',
  passada: 'Passada',
};

export const GOLPE_LABELS: Record<string, string> = {
  fh: 'Forehand',
  bh: 'Backhand',
  vfh: 'Voleio FH',
  vbh: 'Voleio BH',
  smash: 'Smash',
  sw: 'Swing Volley',
  saque: 'Saque',
  approach_fh: 'Approach FH',
  approach_bh: 'Approach BH',
};

export const DIRECAO_LABELS: Record<string, string> = {
  cruzada: 'Cruzada',
  paralela: 'Paralela',
  centro: 'Centro',
  inside_out: 'Inside Out',
  inside_in: 'Inside In',
  aberto: 'Aberto',
  fechado: 'Fechado',
};

export const EFEITO_LABELS: Record<string, string> = {
  topspin: 'Topspin',
  slice: 'Slice',
  flat: 'Flat',
};

export const DETAIL_FIELDS: Array<{
  key: HeatmapDetailKey;
  title: string;
  labels: Record<string, string>;
}> = [
  { key: 'situacao', title: 'Situação', labels: SITUACAO_LABELS },
  { key: 'golpe', title: 'Golpe', labels: GOLPE_LABELS },
  { key: 'direcao', title: 'Direção', labels: DIRECAO_LABELS },
  { key: 'efeito', title: 'Efeito', labels: EFEITO_LABELS },
];

export function labelFor(map: Record<string, string>, key: string): string {
  return map[key] ?? key;
}
