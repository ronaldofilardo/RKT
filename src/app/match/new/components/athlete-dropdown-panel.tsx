'use client';

import type { Athlete } from '../types';
import { AthleteDropdownSearch } from './athlete-dropdown-search';

interface AthleteDropdownPanelProps {
  colorClass: 'sky' | 'emerald';
  filtered: Athlete[];
  selectedAthlete: Athlete | null;
  onSelect: (athlete: Athlete) => void;
  onCreateNew: () => void;
  /** Quando 'OWN' (Meu clube), oculta o nome do clube abaixo de cada atleta para nao poluir a UI. */
  affiliation?: 'OWN' | 'NOT_OWN';
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  isLoading?: boolean;
}

export function AthleteDropdownPanel({
  colorClass,
  filtered,
  selectedAthlete,
  onSelect,
  onCreateNew,
  affiliation,
  searchQuery = '',
  onSearchChange,
  isLoading = false,
}: AthleteDropdownPanelProps) {
  const colorClasses = {
    border: 'border-white/10',
    bgHover: 'hover:bg-telemetry-elevated/60',
    bgSelected: colorClass === 'sky' ? 'bg-telemetry-blue/10' : 'bg-telemetry-volt/10 text-telemetry-volt',
    bgHeader: 'bg-telemetry-elevated',
    borderHeader: 'border-white/10',
    textHeader: 'text-telemetry-text-primary',
    textSubheader: 'text-telemetry-text-muted',
    btnBg: colorClass === 'sky' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-volt text-telemetry-base',
  };

  return (
    <div
      className={`absolute z-30 w-full mt-1 bg-telemetry-card border ${colorClasses.border} rounded-lg shadow-xl max-h-64 overflow-auto`}
    >
      <button
        type="button"
        onClick={onCreateNew}
        className={`w-full px-3 py-2 text-left ${colorClasses.bgHover} flex items-center gap-2 border-b ${colorClasses.borderHeader} ${colorClasses.bgHeader}`}
      >
        <span
          className={`w-7 h-7 rounded-full ${colorClasses.btnBg} flex items-center justify-center font-bold text-lg`}
        >
          +
        </span>
        <div>
          <span className={`font-semibold ${colorClasses.textHeader}`}>Novo atleta</span>
          <p className={`text-xs ${colorClasses.textSubheader}`}>Cadastrar novo jogador</p>
        </div>
      </button>
      {affiliation !== 'OWN' && onSearchChange && (
        <AthleteDropdownSearch value={searchQuery} onChange={onSearchChange} isLoading={isLoading} />
      )}
      {filtered.length > 0 ? (
        filtered.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onSelect(a)}
            className={`w-full px-3 py-2 text-left ${colorClasses.bgHover} flex items-center justify-between ${
              selectedAthlete?.id === a.id ? colorClasses.bgSelected : ''
            }`}
          >
            <div className="min-w-0">
              <span className="font-medium text-telemetry-text-primary">{a.name}</span>
              {a.nickname && (
                <span className="ml-1 text-xs text-telemetry-volt">@{a.nickname}</span>
              )}
              {affiliation !== 'OWN' && a.club && (
                <p className="text-xs text-telemetry-text-muted truncate">{a.club}</p>
              )}
            </div>
            {a.ranking && (
              <span className="text-xs text-telemetry-text-muted bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                #{a.ranking}
              </span>
            )}
          </button>
        ))
      ) : (
        <div className="px-3 py-2 text-telemetry-text-muted/50 text-sm">Nenhum atleta</div>
      )}
    </div>
  );
}
