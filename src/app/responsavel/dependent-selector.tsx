'use client';

import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

interface DependentSelectorProps {
  dependents: DependentSummary[];
  selectedPlayerId: string;
  onChange: (playerId: string) => void;
  label?: string;
}

/** Seletor compacto de dependente para abas individuais do painel do responsável. */
export function DependentSelector({
  dependents,
  selectedPlayerId,
  onChange,
  label = 'Atleta selecionado:',
}: DependentSelectorProps) {
  if (dependents.length <= 1) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 bg-telemetry-card border border-telemetry-border/30 rounded-xl px-4 py-2.5">
      <label htmlFor="dependent-selector" className="text-xs font-semibold text-telemetry-text-muted">
        {label}
      </label>
      <select
        id="dependent-selector"
        value={selectedPlayerId}
        onChange={(e) => onChange(e.target.value)}
        className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-base sm:text-sm text-telemetry-text-primary"
      >
        {dependents.map((d) => (
          <option key={d.playerId} value={d.playerId}>
            {d.name} ({d.trainingCenterName})
          </option>
        ))}
      </select>
    </div>
  );
}
