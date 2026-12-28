'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { LEGAL_DOCUMENTS, type LegalDocumentKey } from '@/core/legal/legal-documents';
import { acceptLegalDocument } from './legal-acceptance.api';

interface LegalAcceptanceModalProps {
  documentKey: LegalDocumentKey;
  ctId?: string;
  onAccepted: (version?: string) => void;
}

const noop = () => undefined;

/** Modal reutilizável para aceite bloqueante de instrumentos jurídicos da Camada 2. */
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
      const accepted = await acceptLegalDocument({
        documentKey: doc.key,
        documentVersion: doc.version,
        ctId,
      });
      if (accepted) onAccepted(doc.version);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar aceite');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={noop}
      size="lg"
      showCloseButton={false}
      closeOnBackdrop={false}
      closeOnEscape={false}
      ariaLabelledBy="legal-modal-title"
      panelClassName="p-6 overflow-y-auto space-y-4"
    >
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
          className="mt-0.5 rounded border-telemetry-border/30"
        />
        <span>Li e concordo com os termos acima</span>
      </label>

      {error && <p role="alert" className="text-xs text-telemetry-error dark:text-red-300">{error}</p>}

      <button
        type="button"
        disabled={!checked || submitting}
        aria-busy={submitting}
        onClick={handleConfirm}
        className="w-full rounded-lg bg-telemetry-blue py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40 cursor-pointer"
      >
        {submitting ? 'Registrando...' : 'Confirmar aceite'}
      </button>
    </Modal>
  );
}
