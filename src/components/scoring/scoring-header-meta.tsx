import { getFormatLabel } from '@/core/scoring/format-labels';

interface ScoringHeaderMetaProps {
  format: string;
  tournamentName?: string | null;
  round?: number | null;
}

export function ScoringHeaderMeta({ format, tournamentName, round }: ScoringHeaderMetaProps) {
  const formatLabel = getFormatLabel(format);
  return (
    <div className="flex items-center justify-center gap-1.5 px-2 text-[10px] text-white/80 py-0.5 rounded-lg bg-telemetry-card/75 border border-white/10 w-full truncate">
      <span className="font-medium text-white/95 whitespace-nowrap">{formatLabel}</span>
      {tournamentName && (
        <>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="truncate">{tournamentName}</span>
        </>
      )}
      {round && (
        <>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Rodada {round}</span>
        </>
      )}
    </div>
  );
}
