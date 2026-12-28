'use client';

import { useRouter } from 'next/navigation';
import type { AppRouteInput } from '@/lib/app-router';
import { useLocateMatches } from './use-locate-matches';
import { LocateMatchesFilters } from './locate-matches-filters';
import { LocateMatchRow } from './locate-match-row';

export default function LocateMatchesPage() {
  const router = useRouter();
  const {
    searchTerm, setSearchTerm,
    filterStatus, setFilterStatus,
    filterTournament, setFilterTournament,
    tournaments, filteredMatches, loading, error, retry,
  } = useLocateMatches();

  return (
    <div className="min-h-screen bg-telemetry-base text-telemetry-text-primary">
      {/* Header */}
      <header className="bg-telemetry-card shadow-sm border-b border-telemetry-border/15 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <button type="button" onClick={() => router.back()} className="text-telemetry-blue-light hover:underline font-medium text-sm">Voltar</button>
          <h1 className="text-xl font-bold text-telemetry-text-primary">Localizar Partidas</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <LocateMatchesFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filterStatus={filterStatus}
          onStatusChange={setFilterStatus}
          filterTournament={filterTournament}
          onTournamentChange={setFilterTournament}
          tournaments={tournaments}
        />

        {/* Resultados */}
        <div className="bg-telemetry-card rounded-xl shadow-sm border border-telemetry-border/15 overflow-hidden">
          <div className="p-6 border-b border-telemetry-border/15 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-telemetry-text-primary">Partidas Encontradas</h2>
            <span className="text-sm text-telemetry-text-muted tabular-nums">{filteredMatches.length} resultado(s)</span>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-telemetry-border/20 border-t-telemetry-blue rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-telemetry-text-primary mb-2">Carregando...</h3>
              <p className="text-telemetry-text-muted text-sm">Buscando partidas no banco de dados.</p>
            </div>
          ) : error ? (
            <div role="alert" className="p-12 text-center space-y-3">
              <h3 className="text-lg font-semibold text-telemetry-error">Erro ao buscar partidas</h3>
              <p className="text-telemetry-text-muted text-sm">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="px-4 py-2 rounded-lg bg-telemetry-blue text-white text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Tentar novamente
              </button>
            </div>
          ) : filteredMatches.length > 0 ? (
            <div className="divide-y divide-telemetry-border/10">
              {filteredMatches.map(match => (
                <LocateMatchRow
                  key={match.id}
                  match={match}
                  onNavigate={(path) => router.push(path as AppRouteInput)}
                />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold text-telemetry-text-primary mb-2">Nenhuma partida encontrada</h3>
              <p className="text-telemetry-text-muted text-sm">Tente ajustar os filtros ou buscar por outros termos.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
