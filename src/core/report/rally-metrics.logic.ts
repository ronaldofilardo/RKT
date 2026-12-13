import type { TimelinePoint } from '@/core/scoring/types';
import type { RallyWonByCategory } from './report-analysis.types';

export function resolvePointRallyCategory(p: TimelinePoint): 'short' | 'medium' | 'long' | null {
  const duracao = p.rallyDetails?.duracao;
  if (duracao === 'opcao_1') return 'short';
  if (duracao === 'opcao_2') return 'medium';
  if (duracao === 'opcao_3') return 'long';

  const len = p.rallyLength;
  if (len > 0) {
    if (len <= 4) return 'short';
    if (len <= 8) return 'medium';
    return 'long';
  }
  return null;
}

export function resolvePointEffectiveRallyLength(p: TimelinePoint): number | null {
  const duracao = p.rallyDetails?.duracao;
  if (duracao === 'opcao_1' && p.rallyLength <= 2) return 3;
  if (duracao === 'opcao_2' && p.rallyLength <= 2) return 6;
  if (duracao === 'opcao_3' && p.rallyLength <= 2) return 10;
  return p.rallyLength > 0 ? p.rallyLength : null;
}

export function computeRallyMetrics(points: TimelinePoint[], player: 'PLAYER_1' | 'PLAYER_2' = 'PLAYER_1') {
  let short = 0;
  let medium = 0;
  let longRallies = 0;
  let totalBalls = 0;
  let pointsCount = 0;
  const won: RallyWonByCategory = {
    shortWon: 0, shortTotal: 0, mediumWon: 0, mediumTotal: 0, longWon: 0, longTotal: 0,
  };

  for (const p of points) {
    const cat = resolvePointRallyCategory(p);
    const isWin = p.winner === player;
    if (cat === 'short') { short++; won.shortTotal++; if (isWin) won.shortWon++; }
    else if (cat === 'medium') { medium++; won.mediumTotal++; if (isWin) won.mediumWon++; }
    else if (cat === 'long') { longRallies++; won.longTotal++; if (isWin) won.longWon++; }

    const len = resolvePointEffectiveRallyLength(p);
    if (len !== null) {
      totalBalls += len;
      pointsCount++;
    }
  }

  return {
    rallyLengthDistribution: { short, medium, long: longRallies },
    rallyAvgLength: pointsCount > 0 ? totalBalls / pointsCount : 0,
    rallyWonByCategory: won,
  };
}
