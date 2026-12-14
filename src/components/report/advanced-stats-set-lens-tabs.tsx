import type { SetBreakdown } from '@/core/report/compute-stats';

// ---------------------------------------------------------------------------
// Tabs de navegação por set (Set Lens) — sem exibir placar no seletor
// ---------------------------------------------------------------------------
export function SetLensTabs({
  sets,
  selectedSet,
  onSelect,
}: {
  sets: SetBreakdown[];
  selectedSet: number;
  onSelect: (setNumber: number) => void;
}) {
  return (
    <div
      className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
      role="tablist"
      aria-label="Navegação de sets"
    >
      {sets.map((s) => {
        const isActive = s.setNumber === selectedSet;
        const tabLabel = s.isMatchTiebreak ? 'MTB' : `Set ${s.setNumber}`;
        return (
          <button
            key={s.setNumber}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(s.setNumber)}
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap lg:w-full ${
              isActive
                ? 'bg-telemetry-active border-2 border-telemetry-volt text-telemetry-text-primary shadow-[0_0_12px_rgba(204,255,0,0.2)]'
                : 'bg-white/5 border border-white/10 text-telemetry-text-muted hover:bg-white/10'
            }`}
          >
            <span>{tabLabel}</span>
            {isActive && (
              <span aria-hidden="true" className="hidden lg:inline-block h-1.5 w-1.5 rounded-full bg-telemetry-volt" />
            )}
          </button>
        );
      })}
    </div>
  );
}
