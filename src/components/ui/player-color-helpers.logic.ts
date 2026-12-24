import type { PlayerColorSource, PlayerColors } from './player-color.logic';
import { MATCH_WINNER_TEXT, NEUTRAL_BORDER, NEUTRAL_TEXT, WINNER_BORDER } from './player-color.logic';

export function buildPairColors(p1Highlighted: boolean, p2Highlighted: boolean): PlayerColors {
  return {
    p1: p1Highlighted ? MATCH_WINNER_TEXT : NEUTRAL_TEXT,
    p2: p2Highlighted ? MATCH_WINNER_TEXT : NEUTRAL_TEXT,
    p1Border: p1Highlighted ? WINNER_BORDER : NEUTRAL_BORDER,
    p2Border: p2Highlighted ? WINNER_BORDER : NEUTRAL_BORDER,
  };
}

function matchesSide(
  value: string | null | undefined,
  primaryId: string,
  partnerId?: string | null,
): boolean {
  return Boolean(value && (value === primaryId || value === partnerId));
}

export function resolveFinishedColors(
  report: PlayerColorSource,
  setsWon: { player1: number; player2: number } | null,
): PlayerColors {
  const p1Won = matchesSide(report.winnerId, report.player1.id, report.player1Partner?.id)
    || Boolean(setsWon && setsWon.player1 > setsWon.player2);
  const p2Won = matchesSide(report.winnerId, report.player2.id, report.player2Partner?.id)
    || Boolean(setsWon && setsWon.player2 > setsWon.player1);
  return buildPairColors(p1Won, p2Won);
}

export function resolveLiveServerColors(
  report: PlayerColorSource,
  stateServer: string | null,
): PlayerColors {
  const lastPoint = Array.isArray(report.timelinePoints) && report.timelinePoints.length > 0
    ? report.timelinePoints[report.timelinePoints.length - 1]
    : null;
  const server = stateServer || lastPoint?.server || lastPoint?.serverId || report.initialServerId;
  const isP1 = server === 'player1' || matchesSide(server, report.player1.id, report.player1Partner?.id);
  const isP2 = server === 'player2' || matchesSide(server, report.player2.id, report.player2Partner?.id);
  return buildPairColors(isP1, isP2);
}
