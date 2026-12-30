'use client';
import type { ScoreboardCardProps } from './scoreboard-card.types';
import { useScoreboardCardData } from './use-scoreboard-card-data';
import { ScoreboardCardHeader } from './scoreboard-card-header';
import { ScoreboardPlayerRow } from './scoreboard-player-row';
import { abbreviateDoublesName } from './doubles-name-abbreviation.logic';

export function ScoreboardCard({ player1, player2, player1Partner, player2Partner, scoreState, isSuspended, format, displayNames, gamePoints, headerLabel, headerTitle, className }: ScoreboardCardProps) {
  const {
    tennisFormat,
    setsWon,
    displayedSets,
    currentSetIndex,
    columnTitles,
    numSets,
    winner,
    isServingP1,
    isServingP2,
  } = useScoreboardCardData({
    scoreState,
    format,
    player1Id: player1?.id,
    player2Id: player2?.id,
  });

  const rowBase = { displayedSets, currentSetIndex, numSets, tennisFormat, setsWon, isSuspended };

  const p1DisplayName = displayNames?.player1 ?? abbreviateDoublesName(player1.name, player1Partner?.name ?? undefined);
  const p2DisplayName = displayNames?.player2 ?? abbreviateDoublesName(player2.name, player2Partner?.name ?? undefined);

  const gameCell = (value: string | undefined) =>
    gamePoints ? (
      <td className="text-center px-1 py-1 text-sm font-sans font-bold tabular-nums border-l border-b border-telemetry-border/10 text-telemetry-score-accent bg-telemetry-elevated antialiased">
        {value}
      </td>
    ) : undefined;

  return (
    <div className={`rounded-xl border overflow-hidden ${className ?? 'mx-1 sm:mx-auto max-w-md'} ${isSuspended ? 'border-telemetry-alert' : 'border-telemetry-border/10 shadow-md bg-telemetry-card'}`}>
      <table className="w-full table-fixed border-collapse">
        <ScoreboardCardHeader
          headerLabel={headerLabel}
          headerTitle={headerTitle}
          numSets={numSets}
          columnTitles={columnTitles}
          currentSetIndex={currentSetIndex}
          gamePointsTitle={gamePoints?.title}
          hasGamePoints={Boolean(gamePoints)}
        />
        <tbody>
          <ScoreboardPlayerRow
            {...rowBase}
            player={player1}
            partner={player1Partner ?? undefined}
            displayName={p1DisplayName}
            side="player1"
            isWinner={winner === 'player1'}
            isServing={isServingP1}
            trailingCell={gameCell(gamePoints?.player1)}
          />
          <ScoreboardPlayerRow
            {...rowBase}
            player={player2}
            partner={player2Partner ?? undefined}
            displayName={p2DisplayName}
            side="player2"
            isWinner={winner === 'player2'}
            isServing={isServingP2}
            isLastRow
            trailingCell={gameCell(gamePoints?.player2)}
          />
        </tbody>
      </table>
    </div>
  );
}
