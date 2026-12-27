import { hexWithAlpha } from './advanced-stats-premium-shared';

export interface ComparativeBarRowProps {
  label: string;
  p1Value: number | string;
  p2Value: number | string;
  p1Num: number;
  p2Num: number;
  tone?: 'default' | 'error';
  p1ColorHex: string;
  p2ColorHex: string;
}

function resolveBarColor(isErrorTone: boolean, wins: boolean, baseHex: string): string {
  if (isErrorTone) return wins ? '#10B981' : '#EF4444';
  return wins ? baseHex : hexWithAlpha(baseHex, 0.35);
}

function clampBarPct(value: number, total: number): number {
  return Math.min(100, Math.max(8, (value / total) * 100));
}

export function ComparativeBarRow({
  label, p1Value, p2Value, p1Num, p2Num, tone = 'default', p1ColorHex, p2ColorHex,
}: ComparativeBarRowProps) {
  const isErrorTone = tone === 'error';
  const p1Wins = isErrorTone ? p1Num < p2Num && p1Num >= 0 : p1Num > p2Num;
  const p2Wins = isErrorTone ? p2Num < p1Num && p2Num >= 0 : p2Num > p1Num;
  const total = (p1Num + p2Num) || 1;
  const p1Class = p1Wins ? 'scale-105' : 'text-telemetry-text-muted';
  const p2Class = p2Wins ? 'scale-105' : 'text-telemetry-text-muted';

  return (
    <div className="py-2 border-b border-white/5 last:border-0">
      <div className="flex justify-between items-center text-xs mb-1">
        <span className={`font-sans tabular-nums font-bold text-sm ${p1Class}`} style={{ color: p1Wins ? p1ColorHex : undefined }}>{p1Value}</span>
        <span className="text-[11px] font-semibold text-telemetry-text-muted px-2 uppercase tracking-wide text-center">{label}</span>
        <span className={`font-sans tabular-nums font-bold text-sm ${p2Class}`} style={{ color: p2Wins ? p2ColorHex : undefined }}>{p2Value}</span>
      </div>
      <div className="grid grid-cols-2 gap-1 items-center h-2 bg-black/20 rounded-full px-0.5 overflow-hidden">
        <div className="flex justify-end h-full overflow-hidden rounded-l-full">
          <div className="h-full w-full rounded-l-full origin-right transition-transform duration-500 ease-out" style={{ transform: `scaleX(${clampBarPct(p1Num, total) / 100})`, backgroundColor: resolveBarColor(isErrorTone, p1Wins, p1ColorHex) }} />
        </div>
        <div className="flex justify-start h-full overflow-hidden rounded-r-full">
          <div className="h-full w-full rounded-r-full origin-left transition-transform duration-500 ease-out" style={{ transform: `scaleX(${clampBarPct(p2Num, total) / 100})`, backgroundColor: resolveBarColor(isErrorTone, p2Wins, p2ColorHex) }} />
        </div>
      </div>
    </div>
  );
}
