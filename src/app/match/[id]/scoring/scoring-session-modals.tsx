import { useState } from 'react';
import { SetSummaryModal } from '@/components/scoring/SetSummaryModal';
import { DoublesArrangementModal } from '@/components/scoring/DoublesArrangementModal';
import { Game2ServerSelectionModal } from '@/components/scoring/Game2ServerSelectionModal';
import { abbreviateDoublesName } from '@/components/scoring/doubles-name-abbreviation.logic';
import type { DoublesArrangement } from '@/core/scoring/types';
import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageHandlers } from './useScoringPageEffects';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { SessionActiveModals } from './scoring-session-active-modals';
import { deriveGame2Selection } from './scoring-session-game2.logic';
import { deriveDoublesSetStartSelection } from './scoring-session-doubles-set.logic';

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
  const [isArrangementOpen, setIsArrangementOpen] = useState(false);
  const [dismissedGame2Sets, setDismissedGame2Sets] = useState<Set<number>>(() => new Set());
  const [dismissedArrangementSets, setDismissedArrangementSets] = useState<Set<number>>(() => new Set());

  const g2 = deriveGame2Selection(match, derived, state.activeModal, dismissedGame2Sets);
  const { showArrangementModal, currentSetIndex } = deriveDoublesSetStartSelection(
    match, derived, state.activeModal, setSummaryModalState.isOpen, dismissedArrangementSets,
  );
  const isDoubles = Boolean(match.matchType === 'DOUBLES' && match.player1Partner && match.player2Partner);

  const handleCloseArrangement = () => {
    setIsArrangementOpen(false);
    setDismissedArrangementSets((prev) => new Set(prev).add(currentSetIndex));
  };

  const handleConfirmArrangement = async (arr: DoublesArrangement, initialServerId?: string) => {
    if (handlers.updateDoublesArrangement) await handlers.updateDoublesArrangement(arr);
    if (initialServerId && initialServerId !== derived.activeServerId && handlers.changeGameServer) {
      await handlers.changeGameServer(initialServerId);
    }
    handleCloseArrangement();
  };

  const handleConfirmGame2 = async (serverId: string, receiverDeuceId: string) => {
    const doubles = derived.effectiveScoreState?.doubles;
    if (doubles && handlers.updateDoublesArrangement && receiverDeuceId !== g2.currentReceiverDeuceId) {
      await handlers.updateDoublesArrangement({ ...doubles, receiveDeuce: { ...doubles.receiveDeuce, [g2.receivingSide]: receiverDeuceId } });
    }
    if (handlers.changeGameServer) await handlers.changeGameServer(serverId);
    setDismissedGame2Sets((prev) => new Set(prev).add(g2.currentSetIndex));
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
        onViewReport={onNavigateReport} onOpenDoublesArrangement={isDoubles ? () => setIsArrangementOpen(true) : undefined}
      />
      {g2.showGame2Modal && (
        <Game2ServerSelectionModal
          isOpen={true} onClose={() => setDismissedGame2Sets((prev) => new Set(prev).add(g2.currentSetIndex))}
          servingSide={g2.servingSide} teamName={g2.teamName} player1={g2.player1} player2={g2.player2}
          receiverPlayer1={g2.receiverPlayer1} receiverPlayer2={g2.receiverPlayer2}
          currentServerId={derived.activeServerId} currentReceiverDeuceId={g2.currentReceiverDeuceId}
          onConfirm={handleConfirmGame2}
        />
      )}
      {isDoubles && (
        <DoublesArrangementModal
          isOpen={isArrangementOpen || showArrangementModal} onClose={handleCloseArrangement} onConfirm={handleConfirmArrangement}
          player1={match.player1} player1Partner={match.player1Partner!} player2={match.player2} player2Partner={match.player2Partner!}
          currentArrangement={derived.effectiveScoreState?.doubles} currentSetIndex={currentSetIndex}
          defaultServingSide={derived.p2IsServing ? 'player2' : 'player1'}
        />
      )}
    </>
  );
}
