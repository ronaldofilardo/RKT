'use client';

import { createPortal } from 'react-dom';
import type { RallyDetailsWithAttribution } from '@/core/scoring/types';
import { WinnerInfo } from './WinnerInfo';
import { ModalActions } from './ModalActions';
import { SectionRenderer } from './SectionRenderer';
import { PointDetailsNotesModal } from './PointDetailsNotesModal';
import { usePointDetailsModal, type PointDetailsDoublesInfo } from './use-point-details-modal';
import { usePointDetailsKeyboard } from './point-details-modal.logic';
import { buildPointDetailsLabels, getPointDetailsContainerClasses } from './point-details-display.logic';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

interface PointDetailsModalProps {
  winnerPlayerSide: 'player1' | 'player2';
  currentServer: 'player1' | 'player2';
  player1Name: string;
  player2Name: string;
  fontScale: number;
  onConfirm: (details: RallyDetailsWithAttribution, audio?: { blob: Blob; durationMs: number }) => void;
  onCancel: () => void;
  doubles?: PointDetailsDoublesInfo;
  howEnded?: import('@/core/scoring/rally.types').RallyTipo;
  whereWinner?: import('@/core/scoring/rally.types').RallySituacao;
  initialSubtipo2?: import('@/core/scoring/rally.types').RallySubtipo2;
  disableKeyboard?: boolean;
  portalContainer?: HTMLElement | null;
}

export function PointDetailsModal(props: PointDetailsModalProps) {
  const { fontScale: _fontScale, ...modalArgs } = props;
  const {
    mounted, showNotesModal, setShowNotesModal, noteText, hasNoteAudio, form, dispatch, refs,
    vencedor, winnerName, hitterCandidates, receiverCandidates, cancelCurrentAction, canConfirm, isDirty,
    confirmPointDetails, persistNoteContent,
  } = usePointDetailsModal(modalArgs);
  const dismiss = useDismissConfirm({ onClose: cancelCurrentAction, enabled: isDirty });
  usePointDetailsKeyboard(mounted && !props.disableKeyboard && !showNotesModal && !dismiss.isConfirmOpen, dismiss.requestDismiss);

  if (!mounted) return null;

  const { isDoubles, doublesWinnerName, doublesLoserName } = buildPointDetailsLabels(
    props.winnerPlayerSide, props.player1Name, props.player2Name, winnerName, props.doubles,
  );
  const { overlayClass, dialogClass } = getPointDetailsContainerClasses(Boolean(props.portalContainer));

  return createPortal(
    <div className={overlayClass}>
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" role="button" tabIndex={-1} aria-label="Fechar modal"
        onClick={dismiss.requestDismiss} onKeyDown={(e) => { if (e.key === 'Escape') dismiss.requestDismiss(); }}
      />
      <div
        className={dialogClass}
        style={{
          backgroundColor: 'var(--court-surface)',
          border: '1px solid rgb(var(--telemetry-border) / 0.1)',
          borderTop: '3px solid rgb(var(--telemetry-blue))',
          fontFamily: 'var(--font-main)',
          fontSize: `calc(var(--sb-scale) * 1em)`,
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes do ponto"
        tabIndex={-1}
      >
        <WinnerInfo
          winnerName={doublesWinnerName}
          loserName={doublesLoserName}
          tipo={form.tipo}
        />
        <SectionRenderer
          form={form} vencedor={vencedor} dispatch={dispatch} refs={refs}
          hitterCandidates={hitterCandidates} receiverCandidates={receiverCandidates}
          startSection={props.howEnded && props.whereWinner ? 3 : 1}
          isDoubles={isDoubles}
          collapseErrorTypes={isDoubles}
        />
        <ModalActions
          canConfirm={canConfirm} noteText={noteText} hasNoteAudio={hasNoteAudio}
          onConfirm={confirmPointDetails} onCancel={cancelCurrentAction}
          onOpenNotes={() => setShowNotesModal(true)}
        />
      </div>
      <PointDetailsNotesModal
        isOpen={showNotesModal} onClose={() => setShowNotesModal(false)}
        onSave={persistNoteContent}
      />
      <DiscardConfirmDialog
        open={dismiss.isConfirmOpen} zIndexClass="z-[2200]" portalContainer={props.portalContainer}
        onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss}
      />
    </div>,
    props.portalContainer ?? document.body
  );
}
