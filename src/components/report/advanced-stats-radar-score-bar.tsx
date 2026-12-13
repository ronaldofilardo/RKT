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
  const fmt = (v: number | null) => {
    if (v === null) return '—';
    return format === 'pct' ? `${v.toFixed(0)}%` : String(Math.round(v));
  };
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[10px] mb-0.5">
        <span className="font-sans tabular-nums font-bold" style={{ color: p1Hex }}>{fmt(p1Value)}</span>
        <span className="text-[9px] text-center px-1 truncate text-telemetry-text-muted">{label}</span>
        <span className="font-sans tabular-nums font-bold" style={{ color: p2Hex }}>{fmt(p2Value)}</span>
      </div>
      <div className="flex h-1.5 rounded-full overflow-hidden bg-white/5">
        <div className="transition-all duration-500" style={{ width: `${p1Pct}%`, background: p1Hex }} />
        <div className="transition-all duration-500" style={{ width: `${100 - p1Pct}%`, background: p2Hex }} />
      </div>
    </div>
  );
}
