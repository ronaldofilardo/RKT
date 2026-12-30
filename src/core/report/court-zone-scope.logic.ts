import type { FirstFaultDetail } from '@/schemas/contracts';
import type { TimelinePoint } from '@/core/scoring/types';

export type CourtScope = 'target' | 'own';

export interface ResolvedPointCourtZone {
  x: number;
  y: number;
  side: 'server' | 'receiver';
  courtScope: CourtScope;
  actorIsP1: boolean;
  rally: Record<string, unknown>;
}

export const ERROR_POINT_TYPES = new Set([
  'DOUBLE_FAULT',
  'FORCED_ERROR',
  'UNFORCED_ERROR',
  'FAULT_FIRST',
  'FAULT_SECOND',
]);

type ZoneLike = { x: number; y: number; side?: 'server' | 'receiver' };
type RallyLike = Record<string, unknown> & { courtZone?: ZoneLike };

/**
 * Extrai `courtZone` de `rallyDetails` (com fallback para `rawAnnotations.rallyDetails`)
 * e classifica se a bola caiu na quadra alvo (`target`, adversária) ou na própria quadra (`own`).
 */
export function resolvePointCourtZone(p: TimelinePoint): ResolvedPointCourtZone | null {
  const ann = p.rawAnnotations as { rallyDetails?: RallyLike } | null | undefined;
  const rally = (p.rallyDetails as RallyLike | null) ?? ann?.rallyDetails;
  const zone = rally?.courtZone;
  if (!rally || !zone || typeof zone.x !== 'number' || typeof zone.y !== 'number') return null;

  const isError = ERROR_POINT_TYPES.has(p.type);
  const actorIsP1 = isError ? p.winner !== 'PLAYER_1' : p.winner === 'PLAYER_1';
  const actorIsServer = (actorIsP1 && p.server === 'player1') || (!actorIsP1 && p.server === 'player2');
  const targetSide: 'server' | 'receiver' = actorIsServer ? 'receiver' : 'server';
  const side: 'server' | 'receiver' = zone.side ?? targetSide;

  return {
    x: zone.x,
    y: zone.y,
    side,
    courtScope: side === targetSide ? 'target' : 'own',
    actorIsP1,
    rally,
  };
}

/**
 * Extrai `courtZone` de `firstFault` (com fallback para `rawAnnotations.firstFaultDetail`)
 * atribuindo sempre ao sacador (`actorIsP1 = server === 'player1'`).
 */
export function resolveFirstFaultCourtZone(p: TimelinePoint): ResolvedPointCourtZone | null {
  const ann = p.rawAnnotations as { firstFaultDetail?: FirstFaultDetail } | null | undefined;
  const firstFault = p.firstFault ?? ann?.firstFaultDetail;
  const zone = firstFault?.courtZone;
  if (!firstFault || !zone || typeof zone.x !== 'number' || typeof zone.y !== 'number') return null;

  const side: 'server' | 'receiver' = zone.side ?? 'receiver';
  return {
    x: zone.x,
    y: zone.y,
    side,
    courtScope: side === 'receiver' ? 'target' : 'own',
    actorIsP1: p.server === 'player1',
    rally: firstFault as Record<string, unknown>,
  };
}
