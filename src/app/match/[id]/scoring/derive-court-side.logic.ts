import type { AnnotationStep, HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';

export type CourtSide = 'server' | 'receiver';

interface DeriveCourtSideInput {
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  step: AnnotationStep;
  winner: 'player1' | 'player2';
  currentServer: 'player1' | 'player2';
}

/**
 * Lado da quadra relativo ao sacador DO PONTO (D5/D6).
 * - ACE / 1ª falta: alvo do saque ⇒ recebedor.
 * - Vencedor = sacador ⇒ a bola pousou do lado do recebedor (e vice-versa).
 * - Com vencedor já escolhido (step details): lado do PERDEDOR.
 * - Antes de "como terminou": default = recebedor (não bloquear o clique).
 */
export function deriveCourtSide({
  howEnded,
  whereWinner,
  step,
  winner,
  currentServer,
}: DeriveCourtSideInput): CourtSide {
  if (howEnded === 'ACE' || howEnded === 'SERVE_FAULT') return 'receiver';
  if (whereWinner === 'sacando') return 'receiver';
  if (whereWinner === 'devolvendo') return 'server';
  if (step === 'details') return winner === currentServer ? 'receiver' : 'server';
  return 'receiver';
}

export function flipCourtSide(side: CourtSide): CourtSide {
  return side === 'server' ? 'receiver' : 'server';
}
