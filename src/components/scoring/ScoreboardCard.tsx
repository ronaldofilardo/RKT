'use client';
import type { ScoreboardCardProps } from './scoreboard-card.types';
import { useScoreboardCardData } from './use-scoreboard-card-data';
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
        <thead>
          <tr className="text-[10px] font-sans font-medium uppercase tracking-wider text-telemetry-text-muted">
            <th
              scope="col"
              aria-label={headerTitle ?? headerLabel ?? 'Jogador'}
              title={headerTitle}
              className="text-left py-0.5 px-1.5 sm:px-2 w-[90px] sm:w-[120px] bg-telemetry-elevated border-b border-telemetry-border/10 truncate"
            >
              {headerLabel ?? null}
            </th>
            <th scope="col" aria-label="Vencedor" className="w-5 sm:w-6 bg-telemetry-elevated border-l border-b border-telemetry-border/10"></th>
            {Array.from({ length: numSets }).map((_, i) => {
              const title = columnTitles[i] ?? `Set ${i + 1}`;
              const isCurrent = i === currentSetIndex;

              return (
                <th
                  key={i}
                  scope="col"
                  aria-label={title}
                  className={`text-center px-0.5 sm:px-1 py-0.5 w-7 sm:w-12 bg-telemetry-elevated border-l border-b border-telemetry-border/10 ${
                    isCurrent ? 'font-bold text-telemetry-score-accent' : 'text-telemetry-score-secondary'
                  }`}
                >
                  {title}
                </th>
              );
            })}
            {gamePoints && (
              <th
                scope="col"
                aria-label="Game em andamento"
                className="text-center px-0.5 sm:px-1 py-0.5 w-9 sm:w-12 bg-telemetry-elevated border-l border-b border-telemetry-border/10 font-bold text-telemetry-score-accent"
              >
                {gamePoints.title ?? 'Pts'}
              </th>
            )}
          </tr>
        </thead>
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
