'use client';

import { useState } from 'react';
import { useToast } from '@/components/Toast';
import type { PendingRequestItem } from './types';
import { SolicitacaoCard } from './solicitacao-card';
import { decideGestorRequest } from './solicitacoes.api';
import { UnlinkRequestsPanel, type UnlinkRequestItem } from './unlink-requests-panel';

interface SolicitacoesTableProps {
  requests: PendingRequestItem[];
  unlinkRequests?: UnlinkRequestItem[];
  unlinkLoading?: boolean;
  unlinkError?: string | null;
  onRefresh: () => void;
  onRefreshUnlink?: () => void;
}

export function SolicitacoesTable({
  requests,
  unlinkRequests = [],
  unlinkLoading = false,
  unlinkError = null,
  onRefresh,
  onRefreshUnlink = () => {},
}: SolicitacoesTableProps) {
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [kind, setKind] = useState<'LINK' | 'UNLINK'>('LINK');
  const unlinkCount = unlinkRequests.length;
  const { toast } = useToast();

  const handleDecision = async (id: string, decision: 'ACCEPT' | 'REJECT') => {
    try {
      setSubmittingId(id);
      const result = await decideGestorRequest(id, decision);
      if (result.ok) onRefresh();
      else toast({ type: 'error', message: result.message });
    } catch {
      toast({ type: 'error', message: 'Erro de conexão ao processar solicitação.' });
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-telemetry-text-primary flex items-center gap-2">
          <span>📩</span> Solicitações ({requests.length + unlinkCount})
        </h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setKind('LINK')}
            className={`px-3 py-1 rounded-md text-xs font-medium ${kind === 'LINK' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}
          >
            Vinculação ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setKind('UNLINK')}
            className={`px-3 py-1 rounded-md text-xs font-medium ${kind === 'UNLINK' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}
          >
            Desvinculação ({unlinkCount})
          </button>
        </div>
      </div>

      {kind === 'UNLINK' ? (
        <UnlinkRequestsPanel
          items={unlinkRequests}
          loading={unlinkLoading}
          error={unlinkError}
          onRefresh={onRefreshUnlink}
        />
      ) : requests.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-8 text-center text-telemetry-text-muted text-sm">
          Nenhuma solicitação de vinculação pendente no momento.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {requests.map((req) => (
            <SolicitacaoCard
              key={req.id}
              request={req}
              submittingId={submittingId}
              onDecision={handleDecision}
            />
          ))}
        </div>
      )}
    </div>
  );
}
