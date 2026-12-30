interface ScoringHeaderMetaProps {
  tournamentName?: string | null;
  round?: number | null;
}

export function ScoringHeaderMeta({ tournamentName, round }: ScoringHeaderMetaProps) {
  if (!tournamentName && !round) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 px-2 text-[10px] text-telemetry-text-muted py-0.5 rounded-lg bg-telemetry-card/95 border border-telemetry-border/20 w-full truncate">
      {tournamentName && <span className="truncate">{tournamentName}</span>}
      {tournamentName && round && (
        <span className="text-telemetry-text-muted/50" aria-hidden="true">·</span>
      )}
      {round && <span className="whitespace-nowrap">Rodada {round}</span>}
    </div>
  );
}
