'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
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
    <>
      <Modal
        open={isOpen}
        onClose={() => { if (!dismiss.isConfirmOpen) dismiss.requestDismiss(); }}
        closeOnEscape={!dismiss.isConfirmOpen}
        title="Solicitar Exclusão da Partida"
        subtitle="A solicitação será enviada ao gestor do clube para aprovação. A justificativa é opcional."
        size="md"
      >
        <textarea
          value={deleteReason}
          onChange={(e) => setDeleteReason(e.target.value)}
          placeholder="Justificativa (opcional)"
          rows={3}
          className="w-full px-3 py-2 bg-telemetry-elevated border border-telemetry-border/20 rounded-lg text-telemetry-text-primary placeholder:text-telemetry-text-muted/60 focus:outline-none focus:border-telemetry-blue focus:ring-2 focus:ring-telemetry-blue/30 transition-colors mb-4"
          maxLength={500}
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary font-medium rounded-xl hover:bg-telemetry-active transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmRequest}
            className="flex-1 px-4 py-2 bg-telemetry-error text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
          >
            Enviar Solicitação
          </button>
        </div>
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
