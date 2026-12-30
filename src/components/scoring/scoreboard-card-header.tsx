'use client';

interface ScoreboardCardHeaderProps {
  headerLabel?: string;
  headerTitle?: string;
  numSets: number;
  columnTitles: string[];
  currentSetIndex: number;
  gamePointsTitle?: string;
  hasGamePoints: boolean;
}

export function ScoreboardCardHeader({
  headerLabel,
  headerTitle,
  numSets,
  columnTitles,
  currentSetIndex,
  gamePointsTitle,
  hasGamePoints,
}: ScoreboardCardHeaderProps) {
  return (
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
        {hasGamePoints && (
          <th
            scope="col"
            aria-label="Game em andamento"
            className="text-center px-0.5 sm:px-1 py-0.5 w-9 sm:w-12 bg-telemetry-elevated border-l border-b border-telemetry-border/10 font-bold text-telemetry-score-accent"
          >
            {gamePointsTitle ?? 'Pts'}
          </th>
        )}
      </tr>
    </thead>
  );
}
