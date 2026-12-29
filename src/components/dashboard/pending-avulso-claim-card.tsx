'use client';

import { useEffect, useState } from 'react';
import {
  fetchPendingAvulsoClaims,
  respondAvulsoClaim,
  type PendingAvulsoClaim,
} from '@/lib/athlete-claims.api';

export function PendingAvulsoClaimCard() {
  const [claims, setClaims] = useState<PendingAvulsoClaim[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPendingAvulsoClaims()
      .then((list) => { if (active) setClaims(list); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (claims.length === 0 && !feedback) return null;

  const respond = async (claimId: string, status: 'APPROVED' | 'REJECTED') => {
    setBusyId(claimId);
    setFeedback(null);
    try {
      const result = await respondAvulsoClaim(claimId, status);
      if (result.ok) {
        setClaims((prev) => prev.filter((c) => c.id !== claimId));
        setFeedback(
          status === 'APPROVED'
            ? 'Vínculo confirmado! Suas partidas já aparecem no histórico.'
            : 'Solicitação recusada.',
        );
      } else {
        setFeedback(result.message ?? 'Não foi possível concluir a ação.');
      }
    } catch {
      setFeedback('Erro de conexão ao responder solicitação.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-2">
      {feedback && (
        <p className="text-xs px-3 py-2 rounded-lg bg-telemetry-bg-surface border border-telemetry-border text-telemetry-text-secondary">
          {feedback}
        </p>
      )}
      {claims.map((claim) => (
        <div
          key={claim.id}
          className="rounded-xl border border-telemetry-accent/30 bg-telemetry-bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-telemetry-text-primary">
              Vínculo de partidas como atleta avulso
            </p>
            <p className="text-xs text-telemetry-text-muted mt-0.5">
              {claim.createdByName ?? 'Um usuário'} registrou {claim.matchesCount} partida(s) com o nome{' '}
              <span className="font-medium text-telemetry-text-primary">&ldquo;{claim.playerName}&rdquo;</span>. É você?
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" disabled={busyId === claim.id} onClick={() => respond(claim.id, 'REJECTED')} className="px-3 py-1.5 rounded-lg text-xs font-medium border border-telemetry-border text-telemetry-text-secondary hover:bg-telemetry-bg-elevated disabled:opacity-50">
              Não sou eu
            </button>
            <button type="button" disabled={busyId === claim.id} onClick={() => respond(claim.id, 'APPROVED')} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-telemetry-accent text-telemetry-bg-base hover:opacity-90 disabled:opacity-50">
              Confirmar vínculo
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
