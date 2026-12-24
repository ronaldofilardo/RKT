'use client';

import type { EntitySearchItem } from '@/app/api/entities/search/entities-search.logic';

interface GuardianEntityOptionsProps {
  listboxId: string;
  query: string;
  items: EntitySearchItem[];
  searching: boolean;
  error: string | null;
  selected: EntitySearchItem | null;
  onChoose: (item: EntitySearchItem) => void;
}

/** Lista rolável com estados de busca para o combobox de clube/treinador. */
export function GuardianEntityOptions({
  listboxId,
  query,
  items,
  searching,
  error,
  selected,
  onChoose,
}: GuardianEntityOptionsProps) {
  const shortQuery = query.trim().length < 2;

  return (
    <div id={listboxId} role="listbox" aria-busy={searching} className="max-h-56 overflow-y-auto p-1.5 space-y-1">
      {shortQuery && (
        <p className="px-2 py-2 text-xs text-telemetry-text-muted">Digite ao menos 2 letras para buscar.</p>
      )}
      {!shortQuery && searching && (
        <p className="px-2 py-2 text-xs text-telemetry-text-muted">Buscando...</p>
      )}
      {!shortQuery && !searching && error && (
        <p className="px-2 py-2 text-xs text-telemetry-error">{error}</p>
      )}
      {!shortQuery && !searching && !error && items.length === 0 && (
        <p className="px-2 py-2 text-xs text-telemetry-text-muted">Nenhum clube ou treinador encontrado.</p>
      )}
      {!shortQuery && items.map((item) => {
        const isSelected = Boolean(selected && selected.id === item.id && selected.kind === item.kind);
        return (
          <button
            key={`${item.kind}-${item.id}`}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => onChoose(item)}
            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
              isSelected
                ? 'bg-telemetry-blue/15 text-telemetry-text-primary ring-1 ring-telemetry-blue'
                : 'text-telemetry-text-primary hover:bg-telemetry-elevated/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold truncate">{item.name}</span>
              <span className="shrink-0 text-[10px] uppercase text-telemetry-text-muted">
                {item.kind === 'COACH' ? 'Treinador' : 'Clube'}
              </span>
            </div>
            {item.detail && (
              <span className="block text-[11px] text-telemetry-text-muted truncate">{item.detail}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
