'use client';

import { useState } from 'react';
import { useToast } from '@/components/Toast';

export interface UnlinkRequestItem {
  id: string;
  targetType: 'ATHLETE' | 'COACH';
  playerId: string | null;
  playerName: string | null;
  requestedByName: string;
  requestedByEmail: string;
  reason: string | null;
  slaExpiresAt: string;
  createdAt: string;
}

interface UnlinkRequestsPanelProps {
  items: UnlinkRequestItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function UnlinkRequestsPanel({ items, loading, error, onRefresh }: UnlinkRequestsPanelProps) {
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const { toast } = useToast();

  const decide = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    setSubmittingId(id);
    try {
      const res = await fetch(`/api/gestor/unlink-requests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      if (!res.ok) throw new Error('Falha ao processar solicitação.');
      toast({ type: 'success', message: decision === 'APPROVE' ? 'Desvinculação aprovada.' : 'Solicitação rejeitada.' });
      onRefresh();
    } catch {
      toast({ type: 'error', message: 'Erro ao processar desvinculação.' });
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) return <p className="text-xs text-telemetry-text-muted p-4">Carregando pedidos de desvinculação...</p>;
  if (error) {
    return (
      <div className="bg-telemetry-card rounded-xl border border-telemetry-error/30 p-6 text-center space-y-2">
        <p className="text-sm text-telemetry-error">{error}</p>
        <button type="button" onClick={onRefresh} className="rounded-lg border border-telemetry-border/30 px-3 py-1 text-xs font-medium text-telemetry-text-primary hover:bg-telemetry-elevated">
          Tentar novamente
        </button>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-6 text-center text-telemetry-text-muted text-sm">
        Nenhum pedido de desvinculação pendente.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.id} className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-telemetry-text-primary">{item.playerName ?? item.requestedByName}</p>
              <p className="text-xs text-telemetry-text-muted">
                {item.targetType === 'ATHLETE' ? 'Atleta' : 'Treinador'} · solicitado por {item.requestedByName}
              </p>
            </div>
            <span className="text-[11px] text-telemetry-orange whitespace-nowrap">
              SLA: {new Date(item.slaExpiresAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
          {item.reason && <p className="text-xs text-telemetry-text-muted">{item.reason}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" disabled={submittingId === item.id} aria-busy={submittingId === item.id || undefined} onClick={() => decide(item.id, 'REJECT')} className="rounded-lg border border-telemetry-border/30 px-3 py-1 text-xs font-medium text-telemetry-text-muted hover:text-telemetry-text-primary disabled:opacity-50 disabled:cursor-not-allowed">
              Rejeitar
            </button>
            <button type="button" disabled={submittingId === item.id} aria-busy={submittingId === item.id || undefined} onClick={() => decide(item.id, 'APPROVE')} className="rounded-lg bg-telemetry-error/90 px-3 py-1 text-xs font-semibold text-white hover:bg-telemetry-error disabled:opacity-50 disabled:cursor-not-allowed">
              {submittingId === item.id ? 'Processando...' : 'Aprovar desvinculação'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
