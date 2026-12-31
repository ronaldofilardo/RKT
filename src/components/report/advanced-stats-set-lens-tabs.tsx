import type { SetBreakdown } from '@/core/report/compute-stats';
import type { SetLensSelection } from './set-lens-all-match.logic';

function TabButton({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap lg:w-full ${
        isActive
          ? 'bg-telemetry-active border-2 border-telemetry-volt text-telemetry-text-primary shadow-[0_0_12px_rgba(204,255,0,0.2)]'
          : 'bg-telemetry-card border border-telemetry-border/15 text-telemetry-text-muted hover:bg-telemetry-active'
      }`}
    >
      <span>{label}</span>
      {isActive && (
        <span aria-hidden="true" className="hidden lg:inline-block h-1.5 w-1.5 rounded-full bg-telemetry-volt" />
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Tabs de navegação por set (Set Lens) — sem exibir placar no seletor
// ---------------------------------------------------------------------------
export function SetLensTabs({
  sets,
  selectedSet,
  showAllTab,
  onSelect,
}: {
  sets: SetBreakdown[];
  selectedSet: SetLensSelection;
  showAllTab: boolean;
  onSelect: (selection: SetLensSelection) => void;
}) {
  return (
    <div
      className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
      role="tablist"
      aria-label="Navegação de sets"
    >
      {showAllTab && (
        <TabButton
          label="Jogo Todo"
          isActive={selectedSet === 'ALL'}
          onClick={() => onSelect('ALL')}
        />
      )}
      {sets.map((s) => (
        <TabButton
          key={s.setNumber}
          label={s.isMatchTiebreak ? 'MTB' : `Set ${s.setNumber}`}
          isActive={selectedSet === s.setNumber}
          onClick={() => onSelect(s.setNumber)}
        />
      ))}
    </div>
  );
}
