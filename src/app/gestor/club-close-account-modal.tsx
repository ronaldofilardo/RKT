'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import type { RescissionReason } from '@/domain/rescission-rules';
import {
  ClubCloseAccountModalBody,
  type CloseAccountPreviewData,
} from './club-close-account-modal-body';
import { fetchCloseAccountPreview, submitCloseAccountRequest } from './club-close-account.api';

interface ClubCloseAccountModalProps {
  clubName: string;
  onClose: () => void;
  onConfirmed: () => void;
}

export function ClubCloseAccountModal({ clubName, onClose, onConfirmed }: ClubCloseAccountModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reason, setReason] = useState<RescissionReason>('NOT_USING');
  const [confirmText, setConfirmText] = useState('');
  const [preview, setPreview] = useState<CloseAccountPreviewData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchCloseAccountPreview()
      .then(setPreview)
      .catch(() => {});
  }, []);

  const showFee = preview && preview.cycle === 'YEARLY' && !(reason === 'IPCA_DISAGREEMENT' && preview.ipcaExemptEligible);

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitCloseAccountRequest({
        reason,
        clubNameConfirmation: confirmText,
      });
      if (!result.ok) {
        setError(result.message || 'Falha ao encerrar conta.');
        return;
      }
      onConfirmed();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Solicitar encerramento (${step}/3)`} size="md">
      <div className="space-y-4">
        {error && <p role="alert" className="text-xs text-telemetry-error bg-telemetry-error/10 border border-telemetry-error/30 p-2.5 rounded-lg">{error}</p>}

        <ClubCloseAccountModalBody
          step={step}
          clubName={clubName}
          reason={reason}
          confirmText={confirmText}
          preview={preview}
          showFee={showFee}
          onReasonChange={setReason}
          onConfirmTextChange={setConfirmText}
        />

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs rounded-lg border border-telemetry-border/30 text-telemetry-text-muted hover:text-telemetry-text-primary">Cancelar</button>
          {step < 3 ? (
            <button type="button" onClick={() => setStep((step + 1) as 2 | 3)} className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-blue hover:opacity-90 text-white">Avançar</button>
          ) : (
            <button type="button" disabled={submitting || confirmText.trim().toLowerCase() !== clubName.trim().toLowerCase()} onClick={handleConfirm} className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-error hover:opacity-90 text-white disabled:opacity-50">
              {submitting ? 'Enviando...' : 'Solicitar encerramento'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
