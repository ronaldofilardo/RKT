export type ClutchStatus = 'CLUTCH' | 'NEUTRAL' | 'DROP' | 'INSUFFICIENT_SAMPLE';

export interface ClutchFactorResult {
  status: ClutchStatus;
  label: string;
  deltaPp: number | null;
}

const MIN_GAME_POINTS = 5;
const MARGIN_PP = 5;

/**
 * Compara % de game points ganhos com % de pontos gerais na partida.
 * Margem de ±5 pp e amostra mínima de 5 game points por jogador.
 */
export function evaluateClutchFactor(
  gamePointsWonPct: number,
  gamePointsTotal: number,
  totalPointsWon: number,
  totalMatchPoints: number,
): ClutchFactorResult {
  if (gamePointsTotal < MIN_GAME_POINTS || totalMatchPoints <= 0) {
    return { status: 'INSUFFICIENT_SAMPLE', label: 'Amostra insuficiente', deltaPp: null };
  }

  const generalPct = (totalPointsWon / totalMatchPoints) * 100;
  const deltaPp = gamePointsWonPct - generalPct;

  if (deltaPp >= MARGIN_PP) {
    return { status: 'CLUTCH', label: 'Joga bem nos decisivos', deltaPp };
  }
  if (deltaPp <= -MARGIN_PP) {
    return { status: 'DROP', label: 'Cai nos decisivos', deltaPp };
  }
  return { status: 'NEUTRAL', label: 'Neutro', deltaPp };
}
