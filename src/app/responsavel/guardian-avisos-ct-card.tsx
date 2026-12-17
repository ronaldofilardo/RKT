'use client';

interface ClubIndicationItem {
  id: string;
  name: string;
  status: string;
  initiatedBy?: string;
  since: string;
}

interface GuardianAvisosCtCardProps {
  ct: ClubIndicationItem;
  badgeClass: string;
  busyId: string | null;
  onRespond: (linkId: string, decision: 'ACCEPT' | 'REJECT') => void;
}

export function GuardianAvisosCtCard({ ct, badgeClass, busyId, onRespond }: GuardianAvisosCtCardProps) {
  const isClubInvite = ct.status === 'PENDING' && ct.initiatedBy === 'GESTOR';
  const busy = busyId === ct.id;

  return (
    <div className="bg-telemetry-card border border-telemetry-border/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-telemetry-text-primary">🏢 {ct.name}</span>
          <span className="text-[10px] text-telemetry-text-muted uppercase">Academia</span>
        </div>
        <p className="text-xs text-telemetry-text-muted mt-1">
          {ct.status === 'ACTIVE' && `Aceito em ${new Date(ct.since).toLocaleDateString('pt-BR')} — Atleta no elenco.`}
          {ct.status === 'PENDING' && isClubInvite && 'Convite recebido do clube — aguardando sua aprovação.'}
          {ct.status === 'PENDING' && !isClubInvite && `Solicitação enviada em ${new Date(ct.since).toLocaleDateString('pt-BR')} — Aguardando aceite do gestor.`}
          {ct.status === 'REJECTED' && 'Solicitação não aceita.'}
          {ct.status === 'ENDED' && 'Vínculo com o clube encerrado.'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {isClubInvite ? (
          <>
            <button type="button" disabled={busy} onClick={() => onRespond(ct.id, 'ACCEPT')} className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50">
              {busy ? 'Salvando...' : 'Aceitar'}
            </button>
            <button type="button" disabled={busy} onClick={() => onRespond(ct.id, 'REJECT')} className="px-3 py-1 rounded-lg border border-telemetry-error/40 text-telemetry-error hover:bg-telemetry-error/10 text-xs font-semibold disabled:opacity-50">
              Recusar
            </button>
          </>
        ) : (
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${badgeClass}`}>
            {ct.status === 'ACTIVE' ? 'Aceito' : ct.status === 'PENDING' ? 'Pendente' : 'Recusado'}
          </span>
        )}
      </div>
    </div>
  );
}
