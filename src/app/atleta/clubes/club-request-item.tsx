'use client';

export interface ClubOption {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  linkStatus: string | null;
}

interface ClubRequestItemProps {
  club: ClubOption;
  submitting: boolean;
  onRequest: (ctId: string) => void;
}

export function ClubRequestItem({ club, submitting, onRequest }: ClubRequestItemProps) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-telemetry-border/30 bg-telemetry-card p-4">
      <div>
        <p className="font-semibold text-sm text-telemetry-text-primary">{club.name}</p>
        {(club.city || club.state) && (
          <p className="text-xs text-telemetry-text-muted">{[club.city, club.state].filter(Boolean).join(' - ')}</p>
        )}
      </div>
      {club.linkStatus === 'ACTIVE' ? (
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400">Vinculado</span>
      ) : club.linkStatus === 'PENDING' ? (
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/15 text-amber-400">Solicitação pendente</span>
      ) : (
        <button
          type="button"
          disabled={submitting}
          onClick={() => onRequest(club.id)}
          className="px-3 py-1.5 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/80 text-white text-xs font-semibold disabled:opacity-50"
        >
          {submitting ? 'Enviando...' : 'Solicitar inclusão'}
        </button>
      )}
    </li>
  );
}
