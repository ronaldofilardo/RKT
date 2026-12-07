import { Fragment } from 'react';
import type { TimelinePoint } from '@/core/scoring/types';
import { getGameEndInfo } from './timeline.logic';
import { GameEndRow } from './timeline-game-end-row';
import { PointRow } from './timeline-point-row';
import type { TimelineDoublesConfig } from './timeline-row.logic';
import { TiebreakBannerRow } from './timeline-set-group-banner';

interface SetGroupPointsProps {
  points: TimelinePoint[];
  hasActiveFilters: boolean;
  isMatchTb?: boolean;
  hideGamesColumn?: boolean;
  isLast: boolean;
  matchId: string;
  player1Name: string;
  player2Name: string;
  doubles?: TimelineDoublesConfig;
  initialGames?: number;
  colSpan: number;
}

function checkFirstPointOfGame(p: TimelinePoint, prev: TimelinePoint | null): boolean {
  if (!prev) return true;
  if (prev.gamesScore.player1 !== p.gamesScore.player1 || prev.gamesScore.player2 !== p.gamesScore.player2) return true;
  return prev.gameScore.player1 === 0 && prev.gameScore.player2 === 0;
}

function resolveSideDisplayName(
  side: 'PLAYER_1' | 'PLAYER_2' | undefined,
  p1: string,
  p2: string,
  doubles?: TimelineDoublesConfig,
): string {
  if (side === 'PLAYER_1') return doubles?.player1PartnerName ? `${p1} / ${doubles.player1PartnerName}` : p1;
  return doubles?.player2PartnerName ? `${p2} / ${doubles.player2PartnerName}` : p2;
}

export function SetGroupPoints({
  points, hasActiveFilters, isMatchTb, hideGamesColumn, isLast,
  matchId, player1Name, player2Name, doubles, initialGames = 0, colSpan,
}: SetGroupPointsProps) {
  return (
    <>
      {points.map((p, i) => {
        const prev = i > 0 ? points[i - 1] : null;
        const next = i < points.length - 1 ? points[i + 1] : null;
        const hasGap = Boolean(!hasActiveFilters && prev && p.pointNumber - prev.pointNumber > 1);
        const isLastPointOfSet = i === points.length - 1;
        const gameEnd = (!hasActiveFilters && !isMatchTb) ? getGameEndInfo(p, next, isLastPointOfSet) : null;
        const winnerName = resolveSideDisplayName(gameEnd?.winner, player1Name, player2Name, doubles);

        return (
          <Fragment key={`${p.setNumber}-${p.pointNumber}`}>
            <PointRow
              point={p} hasGap={hasGap} isLast={isLast && isLastPointOfSet} matchId={matchId}
              isFirstPointOfGame={checkFirstPointOfGame(p, prev)} player1Name={player1Name}
              player2Name={player2Name} doubles={doubles} isMatchTb={isMatchTb}
              hideGamesColumn={hideGamesColumn} initialGames={initialGames}
            />
            {gameEnd && (
              <>
                <GameEndRow
                  point={p} winnerName={winnerName} winnerSide={gameEnd.winner}
                  gameFinalScore={gameEnd.gameFinalScore} isBreak={gameEnd.isBreak} tiebreakStart={gameEnd.isTiebreakEntry}
                />
                {gameEnd.isTiebreakEntry && !hasActiveFilters && (
                  <TiebreakBannerRow colSpan={colSpan} label="Tie-break" sublabel={`${gameEnd.gameFinalScore.player1}x${gameEnd.gameFinalScore.player2} games`} />
                )}
              </>
            )}
          </Fragment>
        );
      })}
    </>
  );
}
