'use client';

import type { ReactNode } from 'react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation" onKeyDown={(e) => { if (e.key === 'Escape' && !dismiss.isConfirmOpen) dismiss.requestDismiss(); }}>
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        role="button"
        tabIndex={-1}
        aria-label="Fechar modal"
        onClick={isConfirming ? undefined : dismiss.requestDismiss}
        onKeyDown={(e) => {
          if (!isConfirming && (e.key === 'Escape' || e.key === 'Enter')) dismiss.requestDismiss();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-score-modal-title"
        className="relative bg-telemetry-card border border-white/10 rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
      >
        <EditScoreConfirmOverlay isConfirming={isConfirming} />

        <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="edit-score-modal-title" className="text-xl font-bold text-telemetry-text-primary shrink-0">
            Editar Placar
          </h2>
          <p className="text-xs sm:text-sm text-telemetry-text-muted sm:text-right">
            Modo de jogo: {getFormatLabel(matchFormat)}
          </p>
        </div>

        {children}
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>
  );
}
