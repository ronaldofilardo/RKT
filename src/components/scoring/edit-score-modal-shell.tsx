'use client';

import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import type { TennisFormat } from '@/core/scoring/types';
import { getFormatLabel } from '@/core/scoring/format-labels';
import { EditScoreConfirmOverlay } from './edit-score-confirm-overlay';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

interface EditScoreModalShellProps {
  children: ReactNode;
  isConfirming: boolean;
  matchFormat: TennisFormat;
  onCancel: () => void;
}

/** Casca do modal: backdrop fechável, card, overlay de salvamento, cabeçalho e slot de conteúdo. */
export function EditScoreModalShell({
  children,
  isConfirming,
  matchFormat,
  onCancel,
}: EditScoreModalShellProps) {
  const dismiss = useDismissConfirm({ onClose: onCancel, isBusy: isConfirming });

  return (
    <>
      <Modal
        open
        onClose={dismiss.requestDismiss}
        size="2xl"
        showCloseButton={false}
        ariaLabelledBy="edit-score-modal-title"
        closeOnBackdrop={!isConfirming}
        closeOnEscape={!isConfirming && !dismiss.isConfirmOpen}
        panelClassName="overflow-hidden flex flex-col"
      >
        <EditScoreConfirmOverlay isConfirming={isConfirming} />

        <div className="px-5 py-3 border-b border-telemetry-border/15 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="edit-score-modal-title" className="text-xl font-bold text-telemetry-text-primary shrink-0">
            Editar Placar
          </h2>
          <p className="text-xs sm:text-sm text-telemetry-text-muted sm:text-right">
            Modo de jogo: {getFormatLabel(matchFormat)}
          </p>
        </div>

        {children}
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
