// ---------------------------------------------------------------------------
// Score bars — também usam as cores do contexto
// ---------------------------------------------------------------------------
export function ScoreBar({
  label,
  p1Value,
  p2Value,
  p1Hex,
  p2Hex,
  format = 'pct',
}: {
  label: string;
  p1Value: number | null;
  p2Value: number | null;
  p1Hex: string;
  p2Hex: string;
  format?: 'pct' | 'number';
}) {
  const p1Num = p1Value ?? 0;
  const p2Num = p2Value ?? 0;
  const total = p1Num + p2Num || 1;
  const p1Pct = p1Value === null && p2Value === null ? 50 : (p1Num / total) * 100;
  const hasBoth = p1Value !== null && p2Value !== null;
  const p1Opacity = hasBoth && p2Num > p1Num ? 'opacity-70' : 'opacity-100';
  const p2Opacity = hasBoth && p1Num > p2Num ? 'opacity-70' : 'opacity-100';
  const fmt = (val: number | null) => {
    if (val === null) return '—';
    return format === 'pct' ? `${val.toFixed(0)}%` : String(Math.round(val));
  };

  return (
    <div>
      <div className="flex justify-between items-baseline text-xs mb-1">
        <span className={`font-sans tabular-nums font-bold ${p1Opacity}`} style={{ color: p1Hex }}>{fmt(p1Value)}</span>
        <span className="text-[11px] font-medium text-center px-2 truncate text-telemetry-text-muted">{label}</span>
        <span className={`font-sans tabular-nums font-bold ${p2Opacity}`} style={{ color: p2Hex }}>{fmt(p2Value)}</span>
      </div>
      <div className="flex gap-px h-2 rounded-full overflow-hidden bg-telemetry-card/80 dark:bg-white/5">
        <div className="transition-all duration-500" style={{ width: `${p1Pct}%`, background: p1Hex }} />
        <div className="transition-all duration-500" style={{ width: `${100 - p1Pct}%`, background: p2Hex }} />
      </div>
    </div>
  );
}
