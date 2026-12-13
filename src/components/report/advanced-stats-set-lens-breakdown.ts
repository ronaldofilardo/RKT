import type { SetBreakdown } from '@/core/report/compute-stats';
import type { RadarAxisData } from './advanced-stats-set-lens-axes';

export function computeSetRadarAxesFromBreakdown(sb: SetBreakdown): RadarAxisData[] {
  const maxW = Math.max(sb.p1Winners, sb.p2Winners, 1);
  const p1Unf = sb.p1UnforcedErrors ?? sb.p1Errors;
  const p2Unf = sb.p2UnforcedErrors ?? sb.p2Errors;
  const prec1 = Math.max(0, Math.min(100, 100 - (p1Unf / Math.max(sb.p1Points, 1)) * 100));
  const prec2 = Math.max(0, Math.min(100, 100 - (p2Unf / Math.max(sb.p2Points, 1)) * 100));
  const totalPts = sb.p1Points + sb.p2Points || 1;
  const totalGames = Math.max(sb.p1Games + sb.p2Games, 1);
  const maxAces = Math.max(sb.p1Aces, sb.p2Aces, 1);

  return [
    { label: 'Games', sublabel: 'eficiência', p1: (sb.p1Games / totalGames) * 100, p2: (sb.p2Games / totalGames) * 100 },
    { label: 'Pontos', sublabel: '% do set', p1: (sb.p1Points / totalPts) * 100, p2: (sb.p2Points / totalPts) * 100 },
    { label: 'Agressividade', sublabel: 'relativo', p1: (sb.p1Winners / maxW) * 100, p2: (sb.p2Winners / maxW) * 100 },
    { label: 'Consistência', sublabel: '% sem ENF', p1: prec1, p2: prec2 },
    { label: 'Aces', sublabel: 'volume', p1: (sb.p1Aces / maxAces) * 100, p2: (sb.p2Aces / maxAces) * 100 },
    { label: 'Domínio', sublabel: 'ritmo geral', p1: sb.p1Points > sb.p2Points ? 85 : 45, p2: sb.p2Points > sb.p1Points ? 85 : 45 },
  ];
}

function compareScores(a: number, b: number): 'p1' | 'p2' | null {
  if (a > b) return 'p1';
  if (b > a) return 'p2';
  return null;
}

function resolveRegularWinner(sb: SetBreakdown): 'p1' | 'p2' | null {
  const byGames = compareScores(sb.p1Games, sb.p2Games);
  if (byGames) return byGames;
  if (sb.isTiebreak) {
    const byTb = compareScores(sb.tiebreakP1 ?? 0, sb.tiebreakP2 ?? 0);
    if (byTb) return byTb;
  }
  return compareScores(sb.p1Points, sb.p2Points);
}

export function computeSetWinnerInfo(
  sb: SetBreakdown,
  player1Name: string,
  player2Name: string,
  p1Hex: string,
  p2Hex: string,
) {
  const tb1 = sb.tiebreakP1 ?? sb.p1Points;
  const tb2 = sb.tiebreakP2 ?? sb.p2Points;
  const winner = sb.isMatchTiebreak ? compareScores(tb1, tb2) : resolveRegularWinner(sb);
  const hasTb = sb.isTiebreak && sb.tiebreakP1 != null && sb.tiebreakP2 != null;
  const regularText = hasTb ? `${sb.p1Games}-${sb.p2Games} (${sb.tiebreakP1}-${sb.tiebreakP2})` : `${sb.p1Games}-${sb.p2Games}`;

  return {
    winner,
    winnerName: winner === 'p1' ? player1Name : winner === 'p2' ? player2Name : null,
    winnerColorHex: winner === 'p1' ? p1Hex : p2Hex,
    scoreText: sb.isMatchTiebreak ? `${tb1}-${tb2}` : regularText,
  };
}
