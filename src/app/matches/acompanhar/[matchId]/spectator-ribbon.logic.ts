import type { SpectatorPoint } from '@/core/spectate';

/** Resolve o símbolo compacto exibido dentro da bolinha do ponto (mesmo padrão do /report). */
export function resolveSpectatorBeadLabel(type: string): string {
  if (type === 'ACE') return 'A';
  if (type === 'WINNER') return 'W';
  if (type === 'DOUBLE_FAULT' || type === 'FAULT_SECOND') return 'DF';
  if (type === 'FORCED_ERROR') return 'EF';
  if (type === 'UNFORCED_ERROR') return 'ENF';
  return '•';
}

/** Calcula quantos pontos consecutivos o vencedor daquele ponto acumulou até aqui. */
export function computePointStreak(points: readonly SpectatorPoint[], targetSeq: number): number {
  const idx = points.findIndex((p) => p.seq === targetSeq);
  if (idx < 0) return 0;
  const side = points[idx].winnerSide;
  let streak = 1;
  for (let i = idx - 1; i >= 0 && points[i].winnerSide === side; i--) {
    streak += 1;
  }
  return streak;
}

export function beadClasses(isSide1: boolean, isBreakPoint: boolean, isSelected: boolean): string {
  const base = isSide1
    ? 'bg-telemetry-text-primary/90 text-telemetry-base'
    : 'bg-telemetry-volt text-telemetry-base';
  const bp = isBreakPoint ? 'ring-1 ring-telemetry-orange' : '';
  const sel = isSelected ? 'ring-2 ring-white scale-110 shadow-md' : 'hover:scale-105';
  return `inline-flex h-6 !min-h-0 min-w-[26px] items-center justify-center rounded-md px-1 font-sans text-[10px] font-bold leading-none transition-transform cursor-pointer ${base} ${bp} ${sel}`;
}
