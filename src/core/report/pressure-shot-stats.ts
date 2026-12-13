import type { TimelinePoint } from '@/core/scoring/types';
import { type ShotAnalysis } from './types';
import { calcPercentage } from './pressure-break-stats.logic';
import { aggregatePlayerOutcomes } from './pressure-outcome-aggregate.logic';
import { computeRallyMetrics, resolvePointEffectiveRallyLength, resolvePointRallyCategory } from './rally-metrics.logic';

export { computePressureStats } from './pressure-break-stats.logic';
export { getPointShotDetails } from './pressure-shot-details.logic';
export type { PointShotDetails } from './pressure-shot-details.logic';
export { computeRallyMetrics, resolvePointEffectiveRallyLength, resolvePointRallyCategory };

function computeNetApproaches(points: TimelinePoint[], player: 'PLAYER_1' | 'PLAYER_2') {
  // Item 1.5: Subidas = Rede ganhas + Passada perdidas pelo jogador
  const netApproachesWon = points.filter(p => p.rallyDetails?.situacao === 'rede' && p.winner === player).length;
  const netApproachesLost = points.filter(p => p.rallyDetails?.situacao === 'passada' && p.winner !== player).length;
  const netApproaches = netApproachesWon + netApproachesLost;
  const netApproachPct = calcPercentage(netApproachesWon, netApproaches);

  return { netApproaches, netApproachesWon, netApproachPct };
}

function countSpecialShots(points: TimelinePoint[]) {
  return {
    lobCount: points.filter(p => p.rallyDetails?.golpe_esp === 'lob').length,
    dropShotCount: points.filter(p => p.rallyDetails?.golpe_esp === 'drop_shot').length,
    smashCount: points.filter(p => p.rallyDetails?.golpe === 'smash').length,
  };
}

export function computeShotAnalysis(points: TimelinePoint[], playerIndex: 1 | 2): ShotAnalysis {
  const player = `PLAYER_${playerIndex}` as const;

  return {
    ...aggregatePlayerOutcomes(points, player),
    ...computeNetApproaches(points, player),
    ...computeRallyMetrics(points, player),
    ...countSpecialShots(points),
  };
}

