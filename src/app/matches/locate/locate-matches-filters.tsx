import type { LocateFilterStatus } from './locate-matches.logic';

interface LocateMatchesFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterStatus: LocateFilterStatus;
  onStatusChange: (value: LocateFilterStatus) => void;
  filterTournament: string;
  onTournamentChange: (value: string) => void;
}

export function LocateMatchesFilters({
  searchTerm,
  onSearchChange,
  filterStatus,
  onStatusChange,
  filterTournament,
  onTournamentChange,
}: LocateMatchesFiltersProps) {
  return (
    <div className="bg-telemetry-card rounded-xl shadow-sm border border-telemetry-border/15 p-6 mb-6">
      <h2 className="text-lg font-semibold text-telemetry-text-primary mb-4">Filtros</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Busca */}
        <div>
          <label htmlFor="locate-search" className="block text-sm font-medium text-telemetry-text-muted mb-1">Buscar</label>
          <input id="locate-search" type="text" value={searchTerm} onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Jogador ou torneio..."
            className="w-full px-3 py-2 bg-telemetry-elevated text-telemetry-text-primary placeholder:text-telemetry-text-muted/70 border border-telemetry-border/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-blue/40" />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="locate-status" className="block text-sm font-medium text-telemetry-text-muted mb-1">Status</label>
          <select id="locate-status" value={filterStatus} onChange={(e) => onStatusChange(e.target.value as LocateFilterStatus)}
            className="w-full px-3 py-2 bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-blue/40">
            <option value="ALL">Todos</option>
            <option value="SCHEDULED">Agendadas</option>
            <option value="IN_PROGRESS">Em Andamento</option>
            <option value="FINISHED">Finalizadas</option>
          </select>
        </div>

        {/* Torneio */}
        <div>
          <label htmlFor="locate-tournament" className="block text-sm font-medium text-telemetry-text-muted mb-1">Torneio</label>
          <select id="locate-tournament" value={filterTournament} onChange={(e) => onTournamentChange(e.target.value)}
            className="w-full px-3 py-2 bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-blue/40">
            <option value="">Todos</option>
            <option value="Copa Clube 2026">Copa Clube 2026</option>
            <option value="Torneio de Verão">Torneio de Verão</option>
            <option value="Campeonato Interno">Campeonato Interno</option>
          </select>
        </div>
      </div>
    </div>
  );
}
