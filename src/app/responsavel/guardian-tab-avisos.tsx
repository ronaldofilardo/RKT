'use client';

import { useState } from 'react';
import { useGuardianIndications } from './use-guardian-indications';
import { NavIcon } from '@/components/ui/nav-icons';
import { GuardianAvisosCtCard } from './guardian-avisos-ct-card';
import { GuardianAvisosAdultNotice } from './responsavel-empty-states';
import { decideGuardianClubRequest } from './guardian-actions.api';

export function GuardianTabAvisos({ playerId, isAdultBeneficiary, onClubLinked }: { playerId?: string; isAdultBeneficiary?: boolean; onClubLinked?: () => void }) {
  const { data, loading, refetch } = useGuardianIndications(isAdultBeneficiary ? undefined : playerId);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isAdultBeneficiary) return <GuardianAvisosAdultNotice />;
  if (loading) return <div className="py-8 text-center text-xs text-telemetry-text-muted">Carregando avisos...</div>;

  const hasItems = (data?.trainingCenters.length ?? 0) > 0 || (data?.coaches.length ?? 0) > 0 || (data?.invites.length ?? 0) > 0;
  if (!hasItems) {
    return (
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-8 text-center text-telemetry-text-muted text-sm space-y-2">
        <p>Nenhuma indicação de clube ou treinador registrada para este dependente.</p>
        <p className="text-xs">Quando você indicar um clube ou treinador no cadastro ou no app, os retornos de aceite aparecerão aqui.</p>
      </div>
    );
  }

  const badgeClass = (st: string) => st === 'ACTIVE'
    ? 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/35'
    : st === 'PENDING' ? 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/30' : 'bg-telemetry-error/15 text-telemetry-error border-telemetry-error/30';

  const handleClubDecision = async (linkId: string, decision: 'ACCEPT' | 'REJECT') => {
    setBusyId(linkId);
    setActionError(null);
    try {
      const result = await decideGuardianClubRequest(linkId, decision);
      if (!result.ok) {
        setActionError(result.message);
        return;
      }
      await refetch();
      onClubLinked?.();
    } catch {
      setActionError('Erro ao enviar resposta para o clube.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-telemetry-text-primary">Avisos de Aceite & Solicitações</h2>
        <p className="text-xs text-telemetry-text-muted">Acompanhe solicitações entre responsáveis, clubes e treinadores.</p>
      </div>
      {actionError && <p role="alert" className="text-xs text-telemetry-error bg-telemetry-error/10 border border-telemetry-error/30 rounded-lg p-3">{actionError}</p>}

      <div className="grid gap-3">
        {data?.trainingCenters.map((ct) => (
          <GuardianAvisosCtCard key={ct.id} ct={ct} badgeClass={badgeClass(ct.status)} busyId={busyId} onRespond={handleClubDecision} />
        ))}

        {data?.coaches.map((c) => (
          <div key={c.id} className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-telemetry-text-primary"><NavIcon itemKey="coach" className="h-4 w-4 shrink-0 text-telemetry-text-muted" />Treinador {c.name}</span>
                <span className="text-xs text-telemetry-text-muted">Treinador Particular</span>
              </div>
              <p className="text-xs text-telemetry-text-muted mt-1">
                {c.status === 'ACTIVE' && 'Vínculo ativo de acompanhamento técnico.'}
                {c.status === 'PENDING' && 'Aguardando confirmação do treinador.'}
                {c.status === 'REJECTED' && 'Solicitação não aceita pelo treinador.'}
              </p>
            </div>
            <span className={`self-start sm:self-center shrink-0 whitespace-nowrap text-xs font-semibold px-2 py-0.5 rounded border ${badgeClass(c.status)}`}>
              {c.status === 'ACTIVE' ? 'Aceito' : c.status === 'PENDING' ? 'Pendente' : 'Recusado'}
            </span>
          </div>
        ))}

        {data?.invites.map((inv) => (
          <div key={inv.id} className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-telemetry-text-primary"><NavIcon itemKey="link" className="h-4 w-4 shrink-0 text-telemetry-text-muted" />Convite Externo: {inv.coachName || 'Treinador'}</span>
              <p className="text-xs text-telemetry-text-muted mt-1">
                {inv.usedAt ? `Convite resgatado em ${new Date(inv.usedAt).toLocaleDateString('pt-BR')}.` : `Convite enviado via WhatsApp/Link (válido até ${new Date(inv.expiresAt).toLocaleDateString('pt-BR')}).`}
              </p>
            </div>
            <span className={`self-start sm:self-center shrink-0 whitespace-nowrap text-xs font-semibold px-2 py-0.5 rounded border ${inv.usedAt ? 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/35' : 'bg-telemetry-blue/15 text-telemetry-blue-light border-telemetry-blue/30'}`}>
              {inv.usedAt ? 'Resgatado' : 'Link Enviado'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
