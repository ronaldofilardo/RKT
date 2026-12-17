export type ClutchStatus = 'CLUTCH' | 'NEUTRAL' | 'DROP' | 'INSUFFICIENT_SAMPLE';

export interface ClutchFactorResult {
  status: ClutchStatus;
  label: string;
  display: string;
  index: number | null;
  deltaPp: number | null;
}

const MIN_PRESSURE_POINTS = 5;
const CLUTCH_RATIO_HIGH = 1.1;
const CLUTCH_RATIO_LOW = 0.9;

/**
 * Índice de desempenho sob pressão: razão entre % de pontos ganhos em
 * situações decisivas e % geral de pontos ganhos na partida (base 1.00).
 */
export function evaluateClutchFactor(
  pressurePointsWonPct: number,
  pressurePointsTotal: number,
  totalPointsWon: number,
  totalMatchPoints: number,
): ClutchFactorResult {
  if (pressurePointsTotal < MIN_PRESSURE_POINTS || totalMatchPoints <= 0 || totalPointsWon <= 0) {
    return {
      status: 'INSUFFICIENT_SAMPLE',
      label: 'Amostra insuficiente',
      display: 'Amostra insuficiente',
      index: null,
      deltaPp: null,
    };
  }

  const generalPct = (totalPointsWon / totalMatchPoints) * 100;
  const index = pressurePointsWonPct / generalPct;
  const deltaPp = pressurePointsWonPct - generalPct;
  const formatted = index.toFixed(2);

  if (index >= CLUTCH_RATIO_HIGH) {
    return { status: 'CLUTCH', label: 'Joga bem nos decisivos', display: formatted, index, deltaPp };
  }
  if (index <= CLUTCH_RATIO_LOW) {
    return { status: 'DROP', label: 'Cai nos decisivos', display: `${formatted} (Queda)`, index, deltaPp };
  }
  return { status: 'NEUTRAL', label: 'Neutro', display: `${formatted} (Neutro)`, index, deltaPp };
}
