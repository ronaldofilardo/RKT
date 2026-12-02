'use client';

export interface CoachPendingRequest {
  id: string;
  playerId: string;
  playerName: string;
  age?: number | null;
  isMinor: boolean;
  isSelfRequest: boolean;
  relation: string;
  guardianName: string;
  consents: { DATA: boolean; BROADCAST: boolean; STATS: boolean };
  requestedAt: string;
}

interface CoachRequestCardProps {
  request: CoachPendingRequest;
  submittingId: string | null;
  onDecision: (id: string, decision: 'ACCEPT' | 'REJECT') => void;
}

export function CoachRequestCard({ request: req, submittingId, onDecision }: CoachRequestCardProps) {
  const isBusy = submittingId === req.id;
  const missingDataConsent = req.isMinor && !req.consents.DATA;

  return (
    <div className="bg-telemetry-card border border-telemetry-border/30 rounded-xl p-4 space-y-3 shadow-sm">
      <div className="flex justify-between items-start gap-2">
        <div>
          <h3 className="font-bold text-sm text-telemetry-text-primary">{req.playerName}</h3>
          <p className="text-xs text-telemetry-text-muted">
            {req.isSelfRequest
              ? 'Solicitação direta de atleta (maior de idade)'
              : `${req.age ? `${req.age} anos` : 'Menor'} • Solicitado por ${req.guardianName} (${req.relation})`}
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 border border-amber-500/30">
          Pendente
        </span>
      </div>

      {req.isMinor && (
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className={`px-1.5 py-0.5 rounded border ${
            req.consents.DATA
              ? 'bg-telemetry-elevated text-emerald-400 border-telemetry-border/30'
              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
          }`}>
            {req.consents.DATA ? 'DATA (Ativo)' : 'DATA pendente pelo responsável'}
          </span>
          {req.consents.BROADCAST && (
            <span className="px-1.5 py-0.5 rounded bg-telemetry-elevated text-telemetry-blue-light border border-telemetry-border/30">
              BROADCAST
            </span>
          )}
          {req.consents.STATS && (
            <span className="px-1.5 py-0.5 rounded bg-telemetry-elevated text-emerald-400 border border-telemetry-border/30">
              STATS
            </span>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-telemetry-border/20 flex gap-2 justify-end">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onDecision(req.id, 'REJECT')}
          className="text-xs px-3 py-1.5 rounded-lg border border-telemetry-error/30 text-telemetry-error hover:bg-telemetry-error/10 disabled:opacity-50 font-medium"
        >
          Recusar
        </button>
        <button
          type="button"
          disabled={isBusy || missingDataConsent}
          title={missingDataConsent ? 'Aguardando consentimento DATA do responsável' : undefined}
          onClick={() => onDecision(req.id, 'ACCEPT')}
          className="text-xs px-4 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 font-semibold"
        >
          {isBusy ? 'Processando...' : 'Aceitar vínculo'}
        </button>
      </div>
    </div>
  );
}
