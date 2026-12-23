'use client';

import { useState } from 'react';
import { LEGAL_DOCUMENTS, type LegalDocumentKey } from '@/core/legal/legal-documents';

interface LegalAcceptanceModalProps {
  documentKey: LegalDocumentKey;
  ctId?: string;
  onAccepted: (version?: string) => void;
}

/** Modal reutilizável para aceite de instrumentos jurídicos da Camada 2. */
export function LegalAcceptanceModal({ documentKey, ctId, onAccepted }: LegalAcceptanceModalProps) {
  const doc = LEGAL_DOCUMENTS[documentKey];
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!checked || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/legal/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentKey: doc.key, documentVersion: doc.version, ctId }),
      });
      if (!res.ok) throw new Error('Falha ao registrar aceite');
      const data = await res.json();
      if (data.accepted) onAccepted(doc.version);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar aceite');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title">
      <div className="w-full max-w-lg rounded-2xl border border-telemetry-border/30 bg-telemetry-card p-6 shadow-2xl space-y-4 text-telemetry-text-primary">
        <div>
          <p className="text-xs uppercase tracking-wide text-telemetry-blue-light font-semibold">Versão {doc.version}</p>
          <h2 id="legal-modal-title" className="text-lg font-bold mt-1">{doc.title}</h2>
        </div>

        <div className="max-h-64 overflow-y-auto rounded-lg border border-telemetry-border/20 bg-telemetry-base/60 p-4 text-xs leading-relaxed text-telemetry-text-muted whitespace-pre-line">
          {doc.body}
        </div>

        <label className="flex items-start gap-2.5 text-xs text-telemetry-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 rounded border-telemetry-border"
          />
          <span>Li e concordo com os termos acima</span>
        </label>

        {error && <p className="text-xs text-telemetry-error">{error}</p>}

        <button
          type="button"
          disabled={!checked || submitting}
          onClick={handleConfirm}
          className="w-full rounded-lg bg-telemetry-blue py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
        >
          {submitting ? 'Registrando...' : 'Confirmar aceite'}
        </button>
      </div>
    </div>
  );
}
