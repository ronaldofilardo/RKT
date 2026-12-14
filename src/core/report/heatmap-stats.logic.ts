import type { TimelinePoint } from '@/core/scoring/types';

/** Pique em % do viewBox da meia quadra (0–100) com contexto do ponto. */
export interface HeatmapSpot {
  x: number;
  y: number;
  side: 'server' | 'receiver';
  pointType: string;
  situacao?: string;
  golpe?: string;
  direcao?: string;
  efeito?: string;
}

export interface HeatmapData {
  total: number;
  points: HeatmapSpot[];
  player1: HeatmapSpot[];
  player2: HeatmapSpot[];
  /** Só faz sentido desenhar a seção com marcas suficientes. */
  visible: boolean;
}

/** Mínimo de piques marcados para a seção de heatmap aparecer no relatório. */
export const HEATMAP_MIN_POINTS = 3;

const ERROR_POINT_TYPES = new Set([
  'DOUBLE_FAULT',
  'FORCED_ERROR',
  'UNFORCED_ERROR',
  'FAULT_FIRST',
  'FAULT_SECOND',
]);

type ZoneLike = { x: number; y: number; side?: 'server' | 'receiver' };
type RallyLike = Record<string, unknown> & { courtZone?: ZoneLike };

const optStr = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v : undefined);

function readZone(p: TimelinePoint): HeatmapSpot | null {
  const ann = p.rawAnnotations as { rallyDetails?: RallyLike } | null | undefined;
  const rally = (p.rallyDetails as RallyLike | null) ?? ann?.rallyDetails;
  const zone = rally?.courtZone;
  if (!zone || typeof zone.x !== 'number' || typeof zone.y !== 'number') return null;
  return {
    x: zone.x,
    y: zone.y,
    side: zone.side ?? 'receiver',
    pointType: p.type,
    situacao: optStr(rally?.situacao),
    golpe: optStr(rally?.golpe),
    direcao: optStr(rally?.direcao),
    efeito: optStr(rally?.efeito),
  };
}

/**
 * Agrega os piques marcados (toggle "Pique") para o heatmap do relatório,
 * atribuídos ao autor do golpe ou do erro (ACE/WINNER → vencedor; erros → perdedor).
 */
export function computeHeatmapData(points: TimelinePoint[]): HeatmapData {
  const all: HeatmapSpot[] = [];
  const player1: HeatmapSpot[] = [];
  const player2: HeatmapSpot[] = [];

  for (const p of points) {
    const spot = readZone(p);
    if (!spot) continue;
    all.push(spot);
    const isError = ERROR_POINT_TYPES.has(p.type);
    const actorIsP1 = isError ? p.winner !== 'PLAYER_1' : p.winner === 'PLAYER_1';
    (actorIsP1 ? player1 : player2).push(spot);
  }

  return {
    total: all.length,
    points: all,
    player1,
    player2,
    visible: all.length >= HEATMAP_MIN_POINTS,
  };
}
