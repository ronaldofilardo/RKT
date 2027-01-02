'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { NavIcon } from '@/components/ui/nav-icons';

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
    <Card padding="md" className="border-telemetry-border/20 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-telemetry-text-primary"><NavIcon itemKey="building" className="h-4 w-4 shrink-0 text-telemetry-text-muted" />{ct.name}</span>
          <span className="text-xs text-telemetry-text-muted">Academia</span>
        </div>
        <p className="text-xs text-telemetry-text-muted mt-1">
          {ct.status === 'ACTIVE' && `Aceito em ${new Date(ct.since).toLocaleDateString('pt-BR')} — Atleta no elenco.`}
          {ct.status === 'PENDING' && isClubInvite && 'Convite recebido do clube — aguardando sua aprovação.'}
          {ct.status === 'PENDING' && !isClubInvite && `Solicitação enviada em ${new Date(ct.since).toLocaleDateString('pt-BR')} — Aguardando aceite do gestor.`}
          {ct.status === 'REJECTED' && 'Solicitação não aceita.'}
          {ct.status === 'ENDED' && 'Vínculo com o clube encerrado.'}
        </p>
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        {isClubInvite ? (
          <>
            <Button size="sm" variant="volt" disabled={busy} onClick={() => onRespond(ct.id, 'ACCEPT')} className="flex-1 sm:flex-none whitespace-nowrap">
              {busy ? 'Salvando...' : 'Aceitar'}
            </Button>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => onRespond(ct.id, 'REJECT')} className="flex-1 sm:flex-none text-telemetry-error border-telemetry-error/40 hover:bg-telemetry-error/10 whitespace-nowrap">
              Recusar
            </Button>
          </>
        ) : (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${badgeClass}`}>
            {ct.status === 'ACTIVE' ? 'Aceito' : ct.status === 'PENDING' ? 'Pendente' : 'Recusado'}
          </span>
        )}
      </div>
    </Card>
  );
}
