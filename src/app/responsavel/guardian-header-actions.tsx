'use client';

interface GuardianHeaderActionsProps {
  onAddDependent: () => void;
}

export function GuardianHeaderActions({ onAddDependent }: GuardianHeaderActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onAddDependent}
        className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
      >
        + Adicionar dependente
      </button>
    </div>
  );
}
