import type { TimelinePoint } from '@/core/scoring/types';
import type { StrokeMatrixRow } from './report-analysis-matrix.types';
import { classifyStrokeCategory } from './stroke-matrix-classify.logic';

const STROKE_DEFINITIONS: Array<{ code: string; name: string }> = [
  { code: 'sq', name: 'Sq' }, { code: 'fh', name: 'FH' }, { code: 'bh', name: 'BH' },
  { code: 'vfh', name: 'VFH' }, { code: 'vbh', name: 'VBH' }, { code: 'svfh', name: 'SVFH' },
  { code: 'svbh', name: 'SVBH' }, { code: 'sm', name: 'Sm' }, { code: 'drop', name: 'Drop' },
  { code: 'lob', name: 'Lob' }, { code: 'bate_pronto', name: 'Bate Pronto' },
  { code: 'approach_fh', name: 'Aproach FH' }, { code: 'approach_bh', name: 'Aproach BH' },
];

type StrokeCounter = { winners: number; forced: number; unforced: number };

function recordStrokeOutcome(entry: StrokeCounter, p: TimelinePoint, player: 'PLAYER_1' | 'PLAYER_2'): void {
  const tipo = p.rallyDetails?.tipo;
  if (p.winner === player) {
    if (p.type === 'WINNER' || tipo === 'winner') entry.winners++;
    return;
  }
  if (p.type === 'UNFORCED_ERROR' || tipo === 'erro_nao_forcado') entry.unforced++;
  else if (p.type === 'FORCED_ERROR' || tipo === 'erro_forcado') entry.forced++;
}

export function computeStrokeMatrixStats(
  points: TimelinePoint[],
  player: 'PLAYER_1' | 'PLAYER_2',
): StrokeMatrixRow[] {
  const isServer = player === 'PLAYER_1' ? 'player1' : 'player2';
  const rowMap = new Map<string, StrokeCounter>(
    STROKE_DEFINITIONS.map((def) => [def.code, { winners: 0, forced: 0, unforced: 0 }]),
  );

  const sqEntry = rowMap.get('sq')!;
  sqEntry.winners = points.filter((p) => p.server === isServer && p.type === 'ACE').length;
  sqEntry.unforced = points.filter((p) => p.server === isServer && p.type === 'DOUBLE_FAULT').length;

  for (const p of points) {
    if (p.type === 'ACE' || p.type === 'DOUBLE_FAULT' || p.type === 'FAULT_FIRST') continue;
    const cat = classifyStrokeCategory(p);
    const entry = cat ? rowMap.get(cat) : undefined;
    if (entry) recordStrokeOutcome(entry, p, player);
  }

  return STROKE_DEFINITIONS.map((def) => {
    const counts = rowMap.get(def.code)!;
    return { code: def.code, name: def.name, winners: counts.winners, forcedErrors: counts.forced, unforcedErrors: counts.unforced, total: counts.winners + counts.forced + counts.unforced };
  });
}
