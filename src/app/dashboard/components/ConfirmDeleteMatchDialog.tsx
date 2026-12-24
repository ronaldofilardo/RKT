'use client';

import { useEffect } from 'react';

interface ConfirmDeleteMatchDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
  error?: string | null;
}

/** Diálogo modal de confirmação de exclusão/arquivamento de partida. */
export function ConfirmDeleteMatchDialog({
  onCancel,
  onConfirm,
  title = 'Excluir partida?',
  description = 'Esta ação não pode ser desfeita.',
  confirmLabel = 'Excluir',
  loading = false,
  error = null,
}: ConfirmDeleteMatchDialogProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loading, onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={loading ? undefined : onCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-match-title"
        className="relative bg-telemetry-card rounded-lg p-6 max-w-sm border border-white/10"
      >
        <h3 id="confirm-delete-match-title" className="font-bold mb-2 text-telemetry-text-primary">{title}</h3>
        <p className="text-sm text-telemetry-text-muted mb-4">{description}</p>
        {error && (
          <p role="alert" className="text-xs text-telemetry-error bg-telemetry-error/10 border border-telemetry-error/30 rounded p-2 mb-3">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2 rounded-lg bg-telemetry-elevated hover:bg-telemetry-active text-telemetry-text-primary transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            aria-busy={loading}
            className="flex-1 py-2 rounded-lg bg-telemetry-error hover:bg-red-500 text-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Excluindo...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
