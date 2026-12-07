'use client';

export type ClubStatusFilter = 'ACTIVE' | 'INACTIVE' | 'ALL';

interface StatusFilterTabsProps {
  value: ClubStatusFilter;
  onChange: (next: ClubStatusFilter) => void;
  label?: string;
}

const OPTIONS: ReadonlyArray<{ value: ClubStatusFilter; label: string }> = [
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'INACTIVE', label: 'Inativos' },
  { value: 'ALL', label: 'Todos' },
];

export function StatusFilterTabs({ value, onChange, label = 'Filtrar por situação' }: StatusFilterTabsProps) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-telemetry-border/20 bg-telemetry-base p-0.5 gap-0.5">
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              active
                ? 'bg-telemetry-blue text-white'
                : 'text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated/40'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
