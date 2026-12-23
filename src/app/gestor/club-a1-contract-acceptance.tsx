'use client';

import { useEffect, useState } from 'react';
import { LEGAL_DOCUMENTS } from '@/core/legal/legal-documents';
import { useLegalGate } from '@/app/components/use-legal-gate';

interface ClubA1ContractAcceptanceProps {
  ctId: string | null;
}

/** Modal de aceite qualificado do Contrato A.1 exigido ao Gestor antes de operar o painel. */
export function ClubA1ContractAcceptance({ ctId }: ClubA1ContractAcceptanceProps) {
  const { needsAcceptance, markAccepted } = useLegalGate(ctId ? 'A1_CLUBE_v1' : null, ctId);
  const [clubName, setClubName] = useState<string | null>(null);
  const [typedName, setTypedName] = useState('');
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!needsAcceptance) return;
    fetch('/api/gestor/club')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setClubName((d?.data?.name ?? d?.name ?? '').trim() || null))
      .catch(() => {});
  }, [needsAcceptance]);

  if (!needsAcceptance) return null;

  const doc = LEGAL_DOCUMENTS.A1_CLUBE_v1;
  const nameMatches = Boolean(clubName) && typedName.trim().toLowerCase() === clubName!.toLowerCase();
  const canSubmit = checked && nameMatches && !submitting;

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/legal/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentKey: doc.key, documentVersion: doc.version, ctId: ctId ?? undefined }),
      });
      if (!res.ok) throw new Error('Falha ao registrar aceite do contrato');
      const data = await res.json();
      if (data.accepted) markAccepted(doc.version);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar aceite');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-labelledby="a1-modal-title">
      <div className="w-full max-w-xl rounded-2xl border border-telemetry-border/30 bg-telemetry-card p-6 shadow-2xl space-y-4 text-telemetry-text-primary">
        <div>
          <p className="text-xs uppercase tracking-wide text-telemetry-blue-light font-semibold">Aceite Qualificado · Versão {doc.version}</p>
          <h2 id="a1-modal-title" className="text-lg font-bold mt-1">{doc.title}</h2>
        </div>

        <div className="max-h-56 overflow-y-auto rounded-lg border border-telemetry-border/20 bg-telemetry-base/60 p-4 text-xs leading-relaxed text-telemetry-text-muted whitespace-pre-line">
          {doc.body}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="a1-confirm-club-name" className="text-xs font-medium text-telemetry-text-muted block">
            Digite o nome do clube (<strong className="text-telemetry-text-primary">{clubName ?? '...'}</strong>) para confirmar:
          </label>
          <input
            id="a1-confirm-club-name"
            type="text"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder="Nome do clube"
            className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-xs text-telemetry-text-primary"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs text-telemetry-text-primary cursor-pointer">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 rounded border-telemetry-border" />
          <span>Li, compreendi e aceito integralmente o Contrato de Prestação de Serviços (A.1) em nome do clube.</span>
        </label>

        {error && <p className="text-xs text-telemetry-error">{error}</p>}

        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleConfirm}
          className="w-full rounded-lg bg-telemetry-blue py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
        >
          {submitting ? 'Registrando aceite...' : 'Assinar e confirmar aceite'}
        </button>
      </div>
    </div>
  );
}
