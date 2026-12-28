import { getFormatLabel } from '@/core/scoring/format-labels';

interface ScoringHeaderMetaProps {
  format: string;
  tournamentName?: string | null;
  round?: number | null;
}

export function ScoringHeaderMeta({ format, tournamentName, round }: ScoringHeaderMetaProps) {
  const formatLabel = getFormatLabel(format);
  return (
    <div className="flex items-center justify-center gap-1.5 px-2 text-[10px] text-telemetry-text-muted py-0.5 rounded-lg bg-telemetry-card/95 border border-telemetry-border/20 w-full truncate">
      <span className="font-medium text-telemetry-text-primary whitespace-nowrap">{formatLabel}</span>
      {tournamentName && (
        <>
          <span className="text-telemetry-text-muted/50" aria-hidden="true">·</span>
          <span className="truncate">{tournamentName}</span>
        </>
      )}
      {round && (
        <>
          <span className="text-telemetry-text-muted/50" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Rodada {round}</span>
        </>
      )}
    </div>
  );
}
