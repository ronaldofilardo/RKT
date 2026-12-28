'use client';

import { ScoringPlayArea } from './ScoringPlayArea';
import { ScoringAnnotationBarsBlock } from './scoring-annotation-bars';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ServeInlineControlsState } from './use-serve-inline-controls';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import type { PiquePopupFlow } from './use-pique-popup-flow';
import { resolveActivePlayerName } from './active-player-name.logic';
import {
  useScoringPageChrome,
  type ScoringPageDerived,
  type ScoringPageEffects,
  type ScoringPageState,
} from './use-scoring-page-chrome';

interface ScoringPagePlayAreaProps {
  state: ScoringPageState;
  handlers: ScoringPageEffects;
  derived: ScoringPageDerived;
  chrome: ReturnType<typeof useScoringPageChrome>;
  match: NonNullable<ScoringPageState['match']>;
  matchId: string;
  serveControls: ServeInlineControlsProps;
  serveOptions?: ServeInlineControlsState['options'];
  piqueOptions?: { piqueEnabled: boolean; onPiqueToggle: () => void };
  annotation: ScoringAnnotationFlow & { piqueFlow?: PiquePopupFlow };
  onNavigateReport: () => void;
  onNavigateDashboard: () => void;
}

export function ScoringPagePlayArea({
  state, handlers, derived, chrome, match, matchId,
  serveControls, serveOptions, piqueOptions, annotation, onNavigateReport, onNavigateDashboard,
}: ScoringPagePlayAreaProps) {
  const {
    effectiveScoreState, p1IsServing, p2IsServing, activeServerId,
    activeReceiverId, isSetPoint, isBreakPoint, isMatchPoint,
    isTiebreak, isSuperTiebreak, isDecidingPoint, canChangeServer,
    winner, isFinished,
  } = derived;

  return (
    <ScoringPlayArea
      match={match}
      effectiveScoreState={effectiveScoreState}
      suspendedSession={state.suspendedSession}
      liveCounters={chrome.liveCounters}
      tacticalInsights={chrome.tacticalInsights}
      completedSetsCount={derived.editScoreCompletedSets?.length ?? 0}
      p1IsServing={p1IsServing}
      p2IsServing={p2IsServing}
      activeServerId={activeServerId}
      activeReceiverId={activeReceiverId}
      canChangeServer={canChangeServer}
      isSetPoint={isSetPoint}
      isBreakPoint={isBreakPoint}
      isMatchPoint={isMatchPoint}
      isTiebreak={isTiebreak}
      isSuperTiebreak={isSuperTiebreak}
      isDecidingPoint={isDecidingPoint}
      winner={winner}
      pointsHistory={state.pointsHistory}
      scoreState={state.scoreState}
      isFinished={isFinished}
      canUndo={derived.canUndo}
      matchId={matchId}
      serverControls={null}
      isServePanelOpen={serveControls.openAction !== null}
      annotationBars={
        <ScoringAnnotationBarsBlock
          annotation={annotation}
          piqueFlow={annotation.piqueFlow}
          serveControls={serveControls}
          serveOptions={serveOptions}
          piqueOptions={piqueOptions}
          currentServer={effectiveScoreState?.server ?? 'player1'}
          serverName={resolveActivePlayerName(match, activeServerId, p1IsServing ? match.player1.name : match.player2.name)}
          receiverName={resolveActivePlayerName(match, activeReceiverId, p1IsServing ? match.player2.name : match.player1.name)}
          courtType={match.courtType ?? null}
        />
      }
      awaitingWinnerSelection={annotation.isSelectWinner}
      onChangeServer={() => state.open('change-server')}
      onSelectReceiverOverride={state.setDecidingPointReceiverOverride}
      onOpenSetSummary={() => chrome.setSetSummaryModalState({ isOpen: true, setNumber: derived.editScoreCompletedSets?.length || 1 })}
      onPoint={annotation.selectWinnerFromCard}
      onSwipeUndo={() => handlers.undoLastPoint()}
      onUndoLastPoint={() => handlers.undoLastPoint()}
      onNavigateReport={onNavigateReport}
      onRegisterAndExit={async () => {
        if (isFinished) await handlers.abandonCurrentSession();
        onNavigateDashboard();
      }}
    />
  );
}
