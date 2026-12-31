'use client';

export interface ClubOption {
  id: string;
  kind: 'CT' | 'COACH';
  name: string;
  city: string | null;
  state: string | null;
  linkStatus: string | null;
}

interface ClubRequestItemProps {
  club: ClubOption;
  submitting: boolean;
  hasPending?: boolean;
  onRequest: (targetId: string, kind: 'CT' | 'COACH') => void;
}

export function ClubRequestItem({ club, submitting, hasPending = false, onRequest }: ClubRequestItemProps) {
  return (
    <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-telemetry-border/20 bg-telemetry-card p-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-sm text-telemetry-text-primary">{club.name}</p>
          <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-telemetry-elevated text-telemetry-text-muted">
            {club.kind === 'COACH' ? 'Treinador' : 'Clube'}
          </span>
        </div>
        {(club.city || club.state) && (
          <p className="text-xs text-telemetry-text-muted">{[club.city, club.state].filter(Boolean).join(' - ')}</p>
        )}
      </div>
      {club.linkStatus === 'ACTIVE' ? (
        <span className="self-start sm:self-center shrink-0 whitespace-nowrap text-xs font-semibold px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400">Vinculado</span>
      ) : club.linkStatus === 'PENDING' ? (
        <span className="self-start sm:self-center shrink-0 whitespace-nowrap text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/15 text-amber-400">Solicitação pendente</span>
      ) : (
        <button
          type="button"
          disabled={submitting || hasPending}
          title={hasPending ? 'Você já possui uma solicitação pendente aguardando aprovação.' : undefined}
          onClick={() => onRequest(club.id, club.kind)}
          className="w-full sm:w-auto shrink-0 whitespace-nowrap min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/80 text-white text-xs font-semibold disabled:opacity-50"
        >
          {submitting ? 'Enviando...' : 'Solicitar vínculo'}
        </button>
      )}
    </li>
  );
}
