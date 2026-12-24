'use client';

import { useState } from 'react';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';
import type { ClubMatchItem } from './types';

interface ClubMatchDeleteRequestModalProps {
  isOpen: boolean;
  match: ClubMatchItem;
  onClose: () => void;
  onConfirm: (match: ClubMatchItem, reason?: string) => void;
}

/** Modal de solicitação de exclusão da partida, encaminhada ao gestor do clube. */
export function ClubMatchDeleteRequestModal({ isOpen, match, onClose, onConfirm }: ClubMatchDeleteRequestModalProps) {
  const [deleteReason, setDeleteReason] = useState('');
  const dismiss = useDismissConfirm({ onClose });

  if (!isOpen) return null;

  const confirmRequest = () => {
    onConfirm(match, deleteReason || undefined);
    setDeleteReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation" onKeyDown={(e) => { if (e.key === 'Escape' && !dismiss.isConfirmOpen) dismiss.requestDismiss(); }}>
      <div className="absolute inset-0 bg-black/60" role="button" tabIndex={0} aria-label="Fechar" onClick={dismiss.requestDismiss} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') dismiss.requestDismiss(); }} />
      <div className="relative bg-telemetry-card border border-white/10 rounded-2xl shadow-2xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-telemetry-text-primary mb-2">Solicitar Exclusão da Partida</h3>
        <p className="text-sm text-telemetry-text-muted mb-4">
          A solicitação será enviada ao gestor do clube para aprovação. A justificativa é opcional.
        </p>
        <textarea
          value={deleteReason}
          onChange={(e) => setDeleteReason(e.target.value)}
          placeholder="Justificativa (opcional)"
          rows={3}
          className="w-full px-3 py-2 bg-telemetry-elevated border border-white/10 rounded-lg text-telemetry-text-primary placeholder:text-telemetry-text-muted/50 focus:outline-none focus:border-telemetry-volt focus:ring-2 focus:ring-telemetry-volt/20 transition-colors mb-4"
          maxLength={500}
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary font-medium rounded-lg hover:bg-white/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmRequest}
            className="flex-1 px-4 py-2 bg-telemetry-alert text-white font-medium rounded-lg hover:opacity-90 transition-colors"
          >
            Enviar Solicitação
          </button>
        </div>
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>
  );
}
