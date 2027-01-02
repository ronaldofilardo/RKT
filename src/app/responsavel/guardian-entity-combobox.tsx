'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { EntitySearchItem } from '@/app/api/entities/search/entities-search.logic';
import { useStaffSearch } from '@/app/signup/use-staff-search';
import { GuardianEntityOptions } from './guardian-entity-options';

interface GuardianEntityComboboxProps {
  selected: EntitySearchItem | null;
  onSelect: (item: EntitySearchItem) => void;
  disabled?: boolean;
}

/** Droplist com linha de busca integrada para clubes ativos e treinadores particulares. */
export function GuardianEntityCombobox({ selected, onSelect, disabled = false }: GuardianEntityComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const { items, searching, error } = useStaffSearch('ALL', query, open && !disabled);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;
    searchInputRef.current?.focus();
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleChoose = (item: EntitySearchItem) => {
    onSelect(item);
    setQuery('');
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-left text-telemetry-text-primary hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:border-telemetry-blue disabled:opacity-50"
      >
        <span className="truncate">
          {selected ? (
            <><span className="font-semibold">{selected.name}</span><span className="ml-2 text-xs text-telemetry-text-muted">{selected.kind === 'COACH' ? 'Treinador' : 'Clube'}</span></>
          ) : (
            <span className="text-telemetry-text-muted">Selecionar clube ou treinador...</span>
          )}
        </span>
        <span aria-hidden="true" className="shrink-0 text-xs text-telemetry-text-muted">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-xl border border-telemetry-border/40 bg-telemetry-card shadow-lg">
          <div className="p-2 border-b border-telemetry-border/20">
            <input
              ref={searchInputRef}
              type="search"
              maxLength={80}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar clube ou treinador por nome"
              placeholder="Buscar por nome (mín. 2 letras)..."
              className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-surface px-2.5 py-1.5 text-xs text-telemetry-text-primary placeholder:text-telemetry-text-muted focus-visible:border-telemetry-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
            />
          </div>
          <GuardianEntityOptions listboxId={listboxId} query={query} items={items} searching={searching} error={error} selected={selected} onChoose={handleChoose} />
        </div>
      )}
    </div>
  );
}
