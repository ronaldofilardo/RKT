import type { HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import { formatPiqueActionLabel, type PiqueServeStep } from '@/components/scoring/pique-action-label.logic';
import { deriveCourtSide, type CourtSide } from '@/app/match/[id]/scoring/derive-court-side.logic';

export type DemoPendingPique =
  | { kind: 'how-ended'; option: HowPointEnded }
  | { kind: 'fault'; faultType: 'out' | 'net' };

export function isDemoAwaitingCardWinner(howEnded: HowPointEnded | null, whereWinner: WhereWinner | null): boolean {
  return Boolean(howEnded && whereWinner && whereWinner !== 'sacando' && whereWinner !== 'devolvendo');
}

export function resolveDemoPiqueSide(pending: DemoPendingPique | null, currentServer: 'player1' | 'player2'): CourtSide {
  return deriveCourtSide({
    howEnded: pending?.kind === 'fault' ? 'SERVE_FAULT' : (pending?.option ?? null),
    faultType: pending?.kind === 'fault' ? pending.faultType : undefined,
    whereWinner: null, step: 'how-ended', winner: 'player1', currentServer,
  });
}

export function resolveDemoPiqueLabel(pending: DemoPendingPique | null, serveStep: PiqueServeStep): string | undefined {
  return formatPiqueActionLabel(pending, serveStep);
}

export function canInvertDemoPiqueSide(pending: DemoPendingPique | null): boolean {
  return !(pending?.kind === 'how-ended' && pending.option === 'ACE');
}

export function demoWinnerForWhere(where: 'sacando' | 'devolvendo', server: 'player1' | 'player2'): 'player1' | 'player2' {
  if (where === 'sacando') return server;
  return server === 'player1' ? 'player2' : 'player1';
}
