import type { TimelinePoint } from '@/core/scoring/types';

export interface PointShotDetails {
  executor: 'PLAYER_1' | 'PLAYER_2';
  outcome: 'winner' | 'unforced_error' | 'forced_error';
  stroke?: string;
  strokeSide?: 'forehand' | 'backhand';
  situacao?: string;
}

const EXCLUDED_POINT_TYPES = new Set<string>(['ACE', 'SERVICE_ACE', 'DOUBLE_FAULT']);
const POINT_TYPE_TO_TIPO: Record<string, string> = {
  WINNER: 'winner',
  UNFORCED_ERROR: 'erro_nao_forcado',
  FORCED_ERROR: 'erro_forcado',
};
const FOREHAND_STROKES = new Set(['fh', 'vfh', 'approach_fh']);
const BACKHAND_STROKES = new Set(['bh', 'vbh', 'approach_bh']);

function resolveStrokeSide(stroke?: string): 'forehand' | 'backhand' | undefined {
  if (!stroke) return undefined;
  if (FOREHAND_STROKES.has(stroke)) return 'forehand';
  return BACKHAND_STROKES.has(stroke) ? 'backhand' : undefined;
}

/**
 * Atribui a autoria de golpes e desfechos de pontos (Fundo, Rede, Passada).
 * Exclui ACE e DOUBLE_FAULT da classificação de lances.
 */
export function getPointShotDetails(p: TimelinePoint): PointShotDetails | null {
  if (EXCLUDED_POINT_TYPES.has(p.type) || p.rallyDetails?.tipo === 'dupla_falta') return null;

  const tipo = p.rallyDetails?.tipo ?? POINT_TYPE_TO_TIPO[p.type];
  if (!tipo) return null;

  const stroke = p.stroke || p.rallyDetails?.golpe || undefined;
  const situacao = p.rallyDetails?.situacao || undefined;
  const strokeSide = resolveStrokeSide(stroke);

  if (tipo === 'winner') return { executor: p.winner, outcome: 'winner', stroke, strokeSide, situacao };

  const errorExecutor = p.winner === 'PLAYER_1' ? 'PLAYER_2' : 'PLAYER_1';
  const outcome = tipo === 'erro_forcado' ? 'forced_error' : 'unforced_error';
  return { executor: errorExecutor, outcome, stroke, strokeSide, situacao };
}
