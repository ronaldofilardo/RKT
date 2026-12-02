'use client';

import { useCallback, useEffect, useState } from 'react';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { CoachRequestCard, type CoachPendingRequest } from './coach-request-card';

export default function TreinadorSolicitacoesPage() {
  const [requests, setRequests] = useState<CoachPendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/coach/requests', { cache: 'no-store' });
      const data = await res.json();
      setRequests(Array.isArray(data.items) ? data.items : []);
      if (!res.ok) setFeedback(data.message ?? 'Não foi possível carregar solicitações.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleDecision = async (id: string, decision: 'ACCEPT' | 'REJECT') => {
    setSubmittingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/coach/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback(decision === 'ACCEPT' ? 'Vínculo aceito com sucesso.' : 'Solicitação recusada.');
        await loadRequests();
      } else {
        setFeedback(data.message ?? 'Erro ao processar solicitação.');
      }
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-telemetry-base">
      <DashboardChrome title="Solicitações de Vínculo" />
      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-bold text-telemetry-text-primary">Solicitações de Vínculo</h1>
        <p className="text-xs sm:text-sm text-telemetry-text-secondary">
          Aceite ou recuse pedidos de atletas maiores de idade ou responsáveis por menores para acompanhamento técnico.
        </p>
      </header>

      {feedback && <p className="text-xs sm:text-sm text-telemetry-blue-light">{feedback}</p>}

      {loading ? (
        <p className="text-sm text-telemetry-text-muted">Carregando solicitações...</p>
      ) : requests.length === 0 ? (
        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-8 text-center text-sm text-telemetry-text-muted">
          Nenhuma solicitação pendente no momento.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {requests.map((req) => (
            <CoachRequestCard key={req.id} request={req} submittingId={submittingId} onDecision={handleDecision} />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
