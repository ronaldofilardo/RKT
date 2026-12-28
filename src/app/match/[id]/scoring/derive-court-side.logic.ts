import type { AnnotationStep, HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';

export type CourtSide = 'server' | 'receiver';

interface DeriveCourtSideInput {
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  step: AnnotationStep;
  winner: 'player1' | 'player2';
  currentServer: 'player1' | 'player2';
  faultType?: 'out' | 'net';
}

/**
 * Lado da quadra relativo ao sacador DO PONTO:
 * - ACE: sempre quadra do recebedor.
 * - SERVE_FAULT: OUT → recebedor; NET → sacador.
 * - Erro (EF/ENF) com vencedor conhecido: autor é o perdedor; erro fora cai na quadra do vencedor.
 * - WINNER com vencedor conhecido: autor é o vencedor; bola cai na quadra do perdedor.
 * - Fallback legado por whereWinner / details / default recebedor.
 */
export function deriveCourtSide({
  howEnded,
  whereWinner,
  step,
  winner,
  currentServer,
  faultType,
}: DeriveCourtSideInput): CourtSide {
  if (howEnded === 'ACE') return 'receiver';
  if (howEnded === 'SERVE_FAULT') return faultType === 'net' ? 'server' : 'receiver';
  if (step === 'details' && (howEnded === 'ERRO_FORCADO' || howEnded === 'ERRO_NAO_FORCADO')) {
    return winner === currentServer ? 'server' : 'receiver';
  }
  if (step === 'details' && howEnded === 'WINNER') {
    return winner === currentServer ? 'receiver' : 'server';
  }
  if (whereWinner === 'sacando') return 'receiver';
  if (whereWinner === 'devolvendo') return 'server';
  if (step === 'details') return winner === currentServer ? 'receiver' : 'server';
  return 'receiver';
}

export function flipCourtSide(side: CourtSide): CourtSide {
  return side === 'server' ? 'receiver' : 'server';
}
