'use client';

import type { ClubAnnotatorOption } from './club-matches-filter.logic';
import { ClubMatchesAthleteSearch } from './club-matches-athlete-search';
import { ClubMatchesRefreshButton } from './club-matches-refresh-button';
import { LoadMoreButton } from './load-more-button';

interface ClubMatchesFilterBarProps {
  annotators: ClubAnnotatorOption[];
  annotator: string;
  athleteSearch?: string;
  onlyDesignated: boolean;
  onlyMine?: boolean;
  isReadOnly?: boolean;
  onAnnotatorChange: (val: string) => void;
  onAthleteSearchChange?: (val: string) => void;
  onOnlyDesignatedChange: (val: boolean) => void;
  onOnlyMineChange?: (val: boolean) => void;
  onCreateMatch?: () => void;
  onRefresh?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
}

export function ClubMatchesFilterBar({
  annotators, annotator, athleteSearch = '', onlyDesignated, onlyMine = false, isReadOnly = false,
  onAnnotatorChange, onAthleteSearchChange, onOnlyDesignatedChange, onOnlyMineChange,
  onCreateMatch, onRefresh, hasMore, loadingMore, onLoadMore,
}: ClubMatchesFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Partidas do Clube</h2>
        <p className="text-xs text-telemetry-text-muted">Todas as anotações agrupadas pela partida de origem; privadas ao final</p>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        {onAthleteSearchChange && (
          <ClubMatchesAthleteSearch value={athleteSearch} onChange={onAthleteSearchChange} />
        )}
        {onOnlyMineChange && (
          <label className="flex items-center gap-1.5 text-xs text-telemetry-text-muted cursor-pointer">
            <input
              id="club-matches-only-mine" name="onlyMine"
              type="checkbox"
              checked={onlyMine}
              onChange={(e) => onOnlyMineChange(e.target.checked)}
              className="accent-telemetry-volt"
            />
            <span>Minhas partidas</span>
          </label>
        )}
        <label className="flex items-center gap-1.5 text-xs text-telemetry-text-muted cursor-pointer">
          <input
            id="club-matches-only-designated" name="onlyDesignated"
            type="checkbox"
            checked={onlyDesignated}
            onChange={(e) => onOnlyDesignatedChange(e.target.checked)}
            className="accent-telemetry-volt"
          />
          <span>Somente designado</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-telemetry-text-muted">
          Membro anotador
          <select
            id="club-matches-annotator" name="annotator"
            value={annotator}
            onChange={(e) => onAnnotatorChange(e.target.value)}
            className="px-2 py-1 rounded-lg border border-telemetry-border/20 bg-telemetry-elevated text-telemetry-text-primary"
          >
            <option value="">Todos</option>
            {annotators.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
        <LoadMoreButton hasMore={hasMore} loading={loadingMore} label="Carregar mais partidas" onClick={onLoadMore} inline />
        <ClubMatchesRefreshButton onClick={onRefresh} />
        {onCreateMatch && (
          <button
            type="button"
            onClick={onCreateMatch}
            disabled={isReadOnly}
            title={isReadOnly ? 'Clube em modo consulta' : undefined}
            className="px-3 py-1.5 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/80 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
          >
            <span aria-hidden="true">+</span>
            <span>Nova Partida</span>
          </button>
        )}
      </div>
    </div>
  );
}
