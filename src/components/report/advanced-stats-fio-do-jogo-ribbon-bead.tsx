import type { TimelinePoint } from '@/core/scoring/types';

interface Props {
  point: TimelinePoint;
  badgeChar: string;
  isSelected: boolean;
  onInspect: (point: TimelinePoint) => void;
  player1Name: string;
  player2Name: string;
}

function resolveBeadSizeClass(badgeChar: string): string {
  if (badgeChar.length >= 3) return 'w-6 h-6 text-xs tracking-tighter';
  if (badgeChar.length > 1) return 'min-w-7 h-7 px-1 text-xs';
  return 'w-6 h-6 text-xs';
}

/** Interactive point bead rendered inside the winning player's ribbon slot. */
export function FioDoJogoRibbonBead({
  point,
  badgeChar,
  isSelected,
  onInspect,
  player1Name,
  player2Name,
}: Props) {
  const isP1 = point.winner === 'PLAYER_1';
  const winnerName = isP1 ? player1Name : player2Name;
  const bpSuffix = point.isBreakPoint ? ' · Break point' : '';
  const label = `Ponto #${point.pointNumber} · Set ${point.setNumber} · Vencedor: ${winnerName} (${point.type})${bpSuffix}`;
  const sizeClass = resolveBeadSizeClass(badgeChar);
  const toneClass = isP1
    ? 'bg-telemetry-volt text-white dark:text-black hover:ring-2 hover:ring-telemetry-volt'
    : 'bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/40 dark:bg-white/90 dark:text-slate-900 dark:border-transparent hover:ring-2 hover:ring-telemetry-text-primary/60';
  const bpClass = point.isBreakPoint && !isSelected ? 'ring-1 ring-telemetry-alert/80' : '';
  const selectedClass = isSelected ? 'scale-125 ring-2 ring-telemetry-text-primary dark:ring-white z-10' : '';

  return (
    <button
      type="button"
      data-testid="point-bead"
      data-point-number={point.pointNumber}
      data-break-point={point.isBreakPoint ? 'true' : undefined}
      aria-pressed={isSelected}
      aria-label={label}
      title={label}
      onClick={() => onInspect(point)}
      className={`relative flex items-center justify-center rounded-md font-sans tabular-nums font-bold transition-colors ${sizeClass} ${toneClass} ${bpClass} ${selectedClass}`}
    >
      {badgeChar}
    </button>
  );
}
