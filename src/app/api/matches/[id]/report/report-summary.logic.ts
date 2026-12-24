import type { TimelinePoint, TennisFormat } from '@/core/scoring/types';
import type { ReportSummary, PlayerPointSummary } from '@/core/report/report-types';
import {
  isAcePoint,
  isDoubleFaultPoint,
  isRallyWinnerPoint,
  isForcedErrorPoint,
  isUnforcedErrorPoint,
} from '@/core/scoring/game-error-classify.logic';
import { aggregateSummarySets } from './report-summary-sets.logic';

export function buildPlayerSummary(
  points: TimelinePoint[],
  isPlayer1: boolean,
): PlayerPointSummary {
  const completedPoints = points.filter((p) => p.type !== 'FAULT_FIRST');
  const winner = isPlayer1 ? 'PLAYER_1' : 'PLAYER_2';
  const serverKey = isPlayer1 ? 'player1' : 'player2';
  const pointsWon = completedPoints.filter((p) => p.winner === winner).length;
  const aces = completedPoints.filter((p) => isAcePoint(p) && p.server === serverKey).length;
  const doubleFaults = completedPoints.filter((p) => isDoubleFaultPoint(p) && p.server === serverKey).length;

  let winners = 0;
  let forcedErrors = 0;
  let unforcedErrors = 0;
  for (const p of completedPoints) {
    if (p.winner === winner) {
      if (isRallyWinnerPoint(p)) winners++;
    } else if (isForcedErrorPoint(p)) {
      forcedErrors++;
    } else if (isUnforcedErrorPoint(p)) {
      unforcedErrors++;
    }
  }

  const breakPoints = completedPoints.filter((p) => p.isBreakPoint && p.server !== serverKey);
  const breakPointsWon = breakPoints.filter((p) => p.winner === winner).length;

  return { pointsWon, aces, winners, forcedErrors, unforcedErrors, doubleFaults, breakPoints: breakPoints.length, breakPointsWon };
}

export function buildReportSummary(
  timelinePoints: TimelinePoint[],
  format?: TennisFormat,
): ReportSummary {
  const completedPoints = timelinePoints.filter((p) => p.type !== 'FAULT_FIRST');
  return {
    totalPoints: completedPoints.length,
    player1: buildPlayerSummary(completedPoints, true),
    player2: buildPlayerSummary(completedPoints, false),
    sets: aggregateSummarySets(completedPoints, format),
  };
}
