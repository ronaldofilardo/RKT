// Cabeçalho + filtros do Momentum & Score Runs (seletor de set)
export function FioDoJogoFilters({
  selectedSetFilter,
  onSelectSet,
  availableSets,
}: {
  selectedSetFilter: number | 'ALL';
  onSelectSet: (set: number | 'ALL') => void;
  availableSets: number[];
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
      <div>
        <div className="text-xs text-telemetry-text-muted">
          Mapeamento horizontal das sequências de domínio e do ritmo da partida
        </div>
      </div>

      {/* Filtro por set */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Seletor de Sets */}
        <div className="flex items-center gap-1 bg-black/30 p-1 rounded-lg border border-telemetry-border/10 text-xs">
          <button
            type="button"
            onClick={() => onSelectSet('ALL')}
            className={`px-2.5 py-1 rounded font-semibold transition-colors ${
              selectedSetFilter === 'ALL'
                ? 'bg-telemetry-active text-telemetry-volt border border-telemetry-volt/40'
                : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            Partida Toda
          </button>
          {availableSets.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSelectSet(s)}
              className={`px-2 py-1 rounded font-semibold transition-colors ${
                selectedSetFilter === s
                  ? 'bg-telemetry-active text-telemetry-volt border border-telemetry-volt/40'
                  : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
              }`}
            >
              Set {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
