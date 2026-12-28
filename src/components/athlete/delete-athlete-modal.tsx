'use client';

import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';

interface DeleteAthleteModalProps {
  athleteName: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  confirmLabel?: string;
  loadingLabel?: string;
  /** Parágrafo principal do aviso. */
  description?: ReactNode;
  /** Nota secundária (ex.: bloqueio por partidas). Oculta quando ausente. */
  note?: ReactNode;
}

export function DeleteAthleteModal({
  athleteName, deleting, onCancel, onConfirm,
  title = 'Excluir Atleta',
  confirmLabel = 'Excluir',
  loadingLabel = 'Excluindo...',
  description,
  note,
}: DeleteAthleteModalProps) {
  return (
    <Modal
      open
      onClose={() => { if (!deleting) onCancel(); }}
      title={title}
      size="md"
      closeOnBackdrop={!deleting}
      closeOnEscape={!deleting}
      showCloseButton={!deleting}
    >
      <p className="text-sm text-telemetry-text-muted mb-4">
        {description ?? (
          <>
            Tem certeza que deseja excluir{' '}
            <span className="font-semibold text-telemetry-text-primary">{athleteName}</span>?
            Esta ação não pode ser desfeita.
          </>
        )}
      </p>
      {note && <p className="text-xs text-telemetry-text-muted mb-6">{note}</p>}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={deleting}
          className="flex-1 px-4 py-2.5 bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary font-medium rounded-xl hover:bg-telemetry-active disabled:opacity-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={deleting}
          aria-busy={deleting}
          className="flex-1 px-4 py-2.5 bg-telemetry-error text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm"
        >
          {deleting ? loadingLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
