import { SetSummaryModal } from '@/components/scoring/SetSummaryModal';
import { DoublesArrangementModal } from '@/components/scoring/DoublesArrangementModal';
import { Game2ServerSelectionModal } from '@/components/scoring/Game2ServerSelectionModal';
import { abbreviateDoublesName } from '@/components/scoring/doubles-name-abbreviation.logic';
import type { DoublesArrangement } from '@/core/scoring/types';
import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageHandlers } from './useScoringPageEffects';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { SessionActiveModals } from './scoring-session-active-modals';
import { useDoublesArrangementModalState } from './use-doubles-arrangement-modal-state';
import { useGame2ModalState } from './use-game2-modal-state';

interface ScoringSessionModalsProps {
  state: ScoringPageState;
  handlers: ScoringPageHandlers;
  derived: ScoringPageDerived;
  match: NonNullable<ScoringPageState['match']>;
  setSummaryModalState: { isOpen: boolean; setNumber: number };
  onCloseSetSummary: () => void;
  onNavigateReport: () => void;
}

export function ScoringSessionModals({
  state, handlers, derived, match, setSummaryModalState, onCloseSetSummary, onNavigateReport,
}: ScoringSessionModalsProps) {
  const { g2, dismissGame2 } = useGame2ModalState(match, derived, state.activeModal);
  const arrangement = useDoublesArrangementModalState(
    match, derived, state.activeModal, setSummaryModalState.isOpen, state.doublesEditScoreNonce,
  );
  const { isDoubles } = arrangement;

  const handleConfirmArrangement = async (arr: DoublesArrangement, initialServerId?: string) => {
    if (handlers.updateDoublesArrangement) await handlers.updateDoublesArrangement(arr);
    if (initialServerId && initialServerId !== derived.activeServerId && handlers.changeGameServer) {
      await handlers.changeGameServer(initialServerId);
    }
    arrangement.closeArrangement();
  };

  const handleConfirmGame2 = async (serverId: string, receiverDeuceId: string) => {
    const doubles = derived.effectiveScoreState?.doubles;
    if (doubles && handlers.updateDoublesArrangement && receiverDeuceId !== g2.currentReceiverDeuceId) {
      await handlers.updateDoublesArrangement({ ...doubles, receiveDeuce: { ...doubles.receiveDeuce, [g2.receivingSide]: receiverDeuceId } });
    }
    if (handlers.changeGameServer) await handlers.changeGameServer(serverId);
    dismissGame2();
  };

  return (
    <>
      <SessionActiveModals state={state} handlers={handlers} match={match} />
      <SetSummaryModal
        isOpen={setSummaryModalState.isOpen} onClose={onCloseSetSummary} timelinePoints={derived.timelinePoints}
        player1Name={isDoubles ? abbreviateDoublesName(match.player1.name, match.player1Partner?.name) : match.player1.name}
        player2Name={isDoubles ? abbreviateDoublesName(match.player2.name, match.player2Partner?.name) : match.player2.name}
        initialSetNumber={setSummaryModalState.setNumber} completedSetsCount={derived.editScoreCompletedSets?.length ?? 0}
        completedSetsData={derived.editScoreCompletedSets} format={match.format as any} isMatchFinished={derived.isFinished}
        onViewReport={onNavigateReport} onOpenDoublesArrangement={isDoubles ? arrangement.openArrangement : undefined}
      />
      {g2.showGame2Modal && (
        <Game2ServerSelectionModal
          isOpen={true} onClose={dismissGame2}
          servingSide={g2.servingSide} teamName={g2.teamName} player1={g2.player1} player2={g2.player2}
          receiverPlayer1={g2.receiverPlayer1} receiverPlayer2={g2.receiverPlayer2}
          currentServerId={derived.activeServerId} currentReceiverDeuceId={g2.currentReceiverDeuceId}
          onConfirm={handleConfirmGame2}
        />
      )}
      {arrangement.isModalOpen && (
        <DoublesArrangementModal
          isOpen={true} onClose={arrangement.closeArrangement} onConfirm={handleConfirmArrangement}
          player1={match.player1} player1Partner={match.player1Partner!} player2={match.player2} player2Partner={match.player2Partner!}
          currentArrangement={derived.effectiveScoreState?.doubles} currentSetIndex={arrangement.currentSetIndex}
          defaultServingSide={derived.p2IsServing ? 'player2' : 'player1'}
        />
      )}
    </>
  );
}
