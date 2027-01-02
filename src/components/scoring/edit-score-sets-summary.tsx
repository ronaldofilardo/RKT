import type { Player } from '@/core/scoring/edit-score-state';

interface SetsSummaryProps {
  title: string;
  sets: Array<{
    p1Games: number;
    p2Games: number;
    winner: Player | null;
  }>;
  playerNames: { p1: string; p2: string };
  startIndex?: number;
}

export function SetsSummary({ title, sets, playerNames, startIndex = 0 }: SetsSummaryProps) {
  if (sets.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-telemetry-text-muted shrink-0">
          {title}
        </p>
        <p
          className="text-xs text-telemetry-text-muted truncate"
          title={`${playerNames.p1} × ${playerNames.p2}`}
        >
          {playerNames.p1} × {playerNames.p2}
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {sets.map((set, idx) => {
          const isWinnerP1 = set.winner === 'player1';
          const isWinnerP2 = set.winner === 'player2';
          const p1CellClass = isWinnerP1
            ? 'bg-telemetry-purple text-white font-bold'
            : 'bg-telemetry-elevated/40 text-telemetry-text-muted';
          const p2CellClass = isWinnerP2
            ? 'bg-telemetry-purple text-white font-bold'
            : 'bg-telemetry-elevated/40 text-telemetry-text-muted';
          const winnerName = isWinnerP1 ? playerNames.p1 : isWinnerP2 ? playerNames.p2 : 'Em andamento';
          const winnerClass = isWinnerP1 ? 'text-telemetry-blue' : isWinnerP2 ? 'text-telemetry-orange-light' : 'text-telemetry-text-muted';

          return (
            <div
              key={idx}
              className="rounded-lg border border-telemetry-border/10 bg-telemetry-elevated/40 px-2.5 py-1.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-medium text-telemetry-text-muted shrink-0">
                  Set {startIndex + idx + 1}
                </span>
                <span className={`text-xs font-semibold truncate ${winnerClass}`} title={winnerName}>
                  {winnerName}
                </span>
              </div>
              <div className="flex items-center justify-center gap-1.5">
                <span className={`min-w-[2rem] text-center font-sans font-semibold tabular-nums px-2 py-0.5 rounded text-xs ${p1CellClass}`}>
                  {set.p1Games}
                </span>
                <span className="text-telemetry-text-muted text-xs">×</span>
                <span className={`min-w-[2rem] text-center font-sans font-semibold tabular-nums px-2 py-0.5 rounded text-xs ${p2CellClass}`}>
                  {set.p2Games}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
