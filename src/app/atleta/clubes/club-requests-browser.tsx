'use client';

import { ClubRequestItem, type ClubOption } from './club-request-item';

interface ClubRequestsBrowserProps {
  items: ClubOption[];
  filter: 'ALL' | 'CT' | 'COACH';
  query: string;
  hasPending: boolean;
  loading: boolean;
  submittingId: string | null;
  feedback: string | null;
  onFilterChange: (next: 'ALL' | 'CT' | 'COACH') => void;
  onQueryChange: (next: string) => void;
  onSearch: () => void;
  onRequest: (targetId: string, kind: 'CT' | 'COACH') => void;
}

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'Todos' },
  { key: 'CT', label: 'Clubes' },
  { key: 'COACH', label: 'Treinadores Particulares' },
] as const;

export function ClubRequestsBrowser({
  items, filter, query, hasPending, loading, submittingId, feedback,
  onFilterChange, onQueryChange, onSearch, onRequest,
}: ClubRequestsBrowserProps) {
  const visibleItems = items.filter((item) => filter === 'ALL' || item.kind === filter);

  return (
    <>
      {hasPending && (
        <div className="rounded-xl border border-telemetry-alert/30 bg-telemetry-alert/10 p-3.5 text-xs sm:text-sm text-telemetry-alert-light">
          Você já possui uma solicitação pendente aguardando aprovação. Aguarde a resposta antes de enviar outra.
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onFilterChange(opt.key)}
            className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap ${filter === opt.key ? 'bg-telemetry-blue text-white border-telemetry-blue' : 'bg-telemetry-card text-telemetry-text-muted border-telemetry-border/30'}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar clube ou treinador por nome..."
          className="flex-1 min-w-0 min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-base sm:text-sm text-telemetry-text-primary"
        />
        <button type="button" onClick={onSearch} className="shrink-0 min-h-[44px] px-4 py-2 rounded-lg bg-telemetry-blue text-white text-sm font-medium whitespace-nowrap">
          Buscar
        </button>
      </div>
      {feedback && <p className="text-xs sm:text-sm text-telemetry-blue-light">{feedback}</p>}
      {loading ? (
        <p className="text-sm text-telemetry-text-muted">Carregando opções...</p>
      ) : visibleItems.length === 0 ? (
        <p className="text-sm text-telemetry-text-muted">Nenhum clube ou treinador encontrado.</p>
      ) : (
        <ul className="space-y-3">
          {visibleItems.map((item) => (
            <ClubRequestItem
              key={`${item.kind}-${item.id}`}
              club={item}
              submitting={submittingId === item.id}
              hasPending={hasPending}
              onRequest={onRequest}
            />
          ))}
        </ul>
      )}
    </>
  );
}
