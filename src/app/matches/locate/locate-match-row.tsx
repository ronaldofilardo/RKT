import { getStatusColor, getStatusLabel, type Match } from './locate-matches.logic';

interface LocateMatchRowProps {
  match: Match;
  onNavigate: (path: string) => void;
}

export function LocateMatchRow({ match, onNavigate }: LocateMatchRowProps) {
  return (
    <div className="p-4 hover:bg-telemetry-elevated/40 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(match.state)}`}>
              {getStatusLabel(match.state)}
            </span>
            {match.tournamentName && (
              <span className="text-xs text-telemetry-text-muted bg-telemetry-elevated px-2 py-0.5 rounded border border-telemetry-border/10">
                {match.tournamentName}
              </span>
            )}
            {match.round && (
              <span className="text-xs text-telemetry-text-muted bg-telemetry-elevated px-2 py-0.5 rounded border border-telemetry-border/10">
                {match.round}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-telemetry-text-primary">
              {match.matchType === 'DOUBLES' && match.player1Partner
                ? `${match.player1.name} / ${match.player1Partner.name}`
                : match.player1.name}
            </span>
            <span className="text-telemetry-text-muted text-sm">vs</span>
            <span className="font-semibold text-telemetry-text-primary">
              {match.matchType === 'DOUBLES' && match.player2Partner
                ? `${match.player2.name} / ${match.player2Partner.name}`
                : match.player2.name}
            </span>
          </div>
          {match.scheduledAt && (
            <p className="text-sm text-telemetry-text-muted mt-1 tabular-nums">
              {new Date(match.scheduledAt).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {match.state === 'SCHEDULED' && (
            <button type="button" onClick={() => onNavigate(`/match/${match.id}/scoring`)}
              className="px-4 py-2 bg-telemetry-blue text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
              Anotar
            </button>
          )}
          {match.state === 'IN_PROGRESS' && (
            <button type="button" onClick={() => onNavigate(`/match/${match.id}`)}
              className="px-4 py-2 bg-telemetry-volt/15 border border-telemetry-volt/40 text-telemetry-volt text-sm font-medium rounded-lg hover:bg-telemetry-volt/25 transition-colors">
              Ver Placar
            </button>
          )}
          {match.state === 'FINISHED' && (
            <button type="button" onClick={() => onNavigate(`/match/${match.id}/report`)}
              className="px-4 py-2 bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary text-sm font-medium rounded-lg hover:bg-telemetry-active transition-colors">
              Relatório
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
