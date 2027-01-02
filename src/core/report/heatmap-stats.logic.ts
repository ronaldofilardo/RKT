import type { TimelinePoint } from '@/core/scoring/types';
import { deriveLegacyCourtSide } from '@/core/scoring/serve-direction-infer.logic';
import { resolveFirstFaultCourtZone, resolvePointCourtZone, type CourtScope } from './court-zone-scope.logic';

/** Pique em % do viewBox da meia quadra (0–100) com contexto do ponto e escopo alvo/própria. */
export interface HeatmapSpot {
  x: number;
  y: number;
  side: 'server' | 'receiver';
  courtScope: CourtScope;
  courtSide?: 'deuce' | 'ad';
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

const optStr = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v : undefined);

/**
 * Agrega os piques marcados (toggle "Quique") para o heatmap do relatório,
 * atribuídos ao autor do golpe ou do erro (ACE/WINNER → vencedor; erros → perdedor).
 */
export function computeHeatmapData(points: TimelinePoint[]): HeatmapData {
  const all: HeatmapSpot[] = [];
  const player1: HeatmapSpot[] = [];
  const player2: HeatmapSpot[] = [];

  for (const p of points) {
    const derivedSide = deriveLegacyCourtSide(p);
    const ff = resolveFirstFaultCourtZone(p);
    if (ff) {
      const ffSpot: HeatmapSpot = {
        x: ff.x,
        y: ff.y,
        side: ff.side,
        courtScope: ff.courtScope,
        courtSide: derivedSide,
        pointType: 'FAULT_FIRST',
        situacao: 'saque',
        golpe: 'saque',
        direcao: optStr(ff.rally.direction),
        efeito: optStr(ff.rally.serveEffect),
      };
      all.push(ffSpot);
      (ff.actorIsP1 ? player1 : player2).push(ffSpot);
    }

    const resolved = resolvePointCourtZone(p);
    if (!resolved) continue;
    const spot: HeatmapSpot = {
      x: resolved.x,
      y: resolved.y,
      side: resolved.side,
      courtScope: resolved.courtScope,
      courtSide: derivedSide,
      pointType: p.type,
      situacao: optStr(resolved.rally.situacao),
      golpe: optStr(resolved.rally.golpe),
      direcao: optStr(resolved.rally.direcao),
      efeito: optStr(resolved.rally.efeito),
    };
    all.push(spot);
    (resolved.actorIsP1 ? player1 : player2).push(spot);
  }

  return {
    total: all.length,
    points: all,
    player1,
    player2,
    visible: all.length >= HEATMAP_MIN_POINTS,
  };
}
