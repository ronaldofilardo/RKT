'use client';

import { createPortal } from 'react-dom';
import type { RallyDetailsWithAttribution } from '@/core/scoring/types';
import { WinnerInfo } from './WinnerInfo';
import { ModalActions } from './ModalActions';
import { SectionRenderer } from './SectionRenderer';
import { PointDetailsNotesModal } from './PointDetailsNotesModal';
import { usePointDetailsModal, type PointDetailsDoublesInfo } from './use-point-details-modal';
import { abbreviateDoublesName } from './doubles-name-abbreviation.logic';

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
  disableKeyboard?: boolean;
  portalContainer?: HTMLElement | null;
}

export function PointDetailsModal(props: PointDetailsModalProps) {
  const { fontScale: _fontScale, ...modalArgs } = props;
  const {
    mounted, showNotesModal, setShowNotesModal, noteText, hasNoteAudio, form, dispatch, refs,
    vencedor, winnerName, hitterCandidates, receiverCandidates, cancelCurrentAction, canConfirm,
    confirmPointDetails, persistNoteContent,
  } = usePointDetailsModal(modalArgs);

  if (!mounted) return null;

  /**
   * S3 fix: em duplas, o header da cascata ("Como foi o erro de X?" / "Como foi o winner de X?")
   * não deve exibir o nome individual do jogador — isso confunde o anotador.
   * Usamos "Dupla 1" / "Dupla 2" (com os nomes abreviados entre parênteses) para identificar
   * qual equipe ganhou ou errou o ponto, sem nomear um jogador específico.
   */
  const isDoubles = Boolean(props.doubles);
  const p1Pair = abbreviateDoublesName(props.player1Name, props.doubles?.player1Partner?.name);
  const p2Pair = abbreviateDoublesName(props.player2Name, props.doubles?.player2Partner?.name);
  const isP1Winner = props.winnerPlayerSide === 'player1';
  const doublesWinnerName = isDoubles ? `Dupla ${isP1Winner ? '1' : '2'} (${isP1Winner ? p1Pair : p2Pair})` : winnerName;
  const doublesLoserName = isDoubles ? `Dupla ${isP1Winner ? '2' : '1'} (${isP1Winner ? p2Pair : p1Pair})` : (isP1Winner ? props.player2Name : props.player1Name);

  const isContained = Boolean(props.portalContainer);
  const overlayClass = isContained
    ? 'absolute inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-2'
    : 'fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm';
  const dialogClass = isContained
    ? 'animate-[fadeInSlideUp_0.2s_ease-out] w-full max-w-full rounded-[16px] shadow-2xl flex flex-col max-h-[96%] overflow-y-auto'
    : 'animate-[fadeInSlideUp_0.2s_ease-out] w-[clamp(280px,90vw,560px)] landscape:w-[clamp(320px,85vw,580px)] modal-max-w-tablet mx-4 rounded-[20px] shadow-2xl flex flex-col max-h-[90vh] landscape:max-h-[96vh]';

  return createPortal(
    <div
      className={overlayClass}
      role="button"
      tabIndex={-1}
      aria-label="Fechar modal"
      onClick={(e) => { if (e.target === e.currentTarget) cancelCurrentAction(); }}
      onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') cancelCurrentAction(); }}
    >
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
    </div>,
    props.portalContainer ?? document.body
  );
}
