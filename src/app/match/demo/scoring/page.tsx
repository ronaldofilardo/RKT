'use client';

import { useRef, useState } from 'react';
import { ScoringPlayArea } from '@/app/match/[id]/scoring/ScoringPlayArea';
import { PointAnnotationBars } from '@/components/scoring/PointAnnotationBars';
import { PointDetailsModal } from '@/components/scoring/PointDetailsModal';
import { PiqueCourtModal } from '@/components/scoring/pique-court-modal';
import { PiqueConfirmDialog } from '@/components/scoring/PiqueConfirmDialog';
import { ActionBarView } from '@/components/scoring/ActionBar.view';
import { TourOverlay } from '@/components/tour/tour-overlay';
import { DEMO_LIVE_COUNTERS, DEMO_MATCH, toDemoRallySituacao, toDemoRallyTipo } from './demo-scoring.fixtures';
import { DemoPhoneFrame } from './demo-phone-frame';
import { DemoHintBubble, resolveDemoBubbleHint, type DemoBubbleHint } from './demo-scoring-hints';
import { useDemoScoring } from './use-demo-scoring';

export default function DemoScoringPage() {
  const s = useDemoScoring();
  const [hint, setHint] = useState<DemoBubbleHint | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const overlayOpen = Boolean(s.pendingPique || s.piqueConfirmOpen || s.pendingWinner);
  const onInspect = (e: React.SyntheticEvent) => setHint(overlayOpen ? null : resolveDemoBubbleHint(e.target, hostRef.current));

  return (
    <DemoPhoneFrame notice={s.notice}>
      <div
        ref={hostRef}
        className="relative flex-1 min-h-0 flex flex-col"
        onMouseOver={onInspect}
        onFocus={onInspect}
        onMouseLeave={() => setHint(null)}
        onBlur={() => setHint(null)}
        onTouchStart={onInspect}
      >
      <DemoHintBubble hint={overlayOpen ? null : hint} />
      <div
        className="flex-1 min-h-0 flex flex-col select-none touch-manipulation"
        data-tour="scoring-main"
      >
        <ScoringPlayArea
          match={DEMO_MATCH} effectiveScoreState={s.scoreState} suspendedSession={null}
          liveCounters={DEMO_LIVE_COUNTERS} tacticalInsights={[]} completedSetsCount={0}
          p1IsServing={s.demo.server === 1} p2IsServing={s.demo.server === 2}
          activeServerId={s.scoreState.serverId} activeReceiverId={s.demo.server === 1 ? 'demo-p2' : 'demo-p1'}
          isSetPoint={false} isBreakPoint={false} isMatchPoint={false} isTiebreak={false} isSuperTiebreak={false}
          winner={null} pointsHistory={[]} scoreState={s.scoreState} isFinished={false} canUndo={s.demo.history.length > 0}
          matchId="demo" isServePanelOpen={s.openServe !== null} awaitingWinnerSelection={s.isSelectWinner}
          annotationBars={
            <PointAnnotationBars
              isSelectWinner={s.isSelectWinner} howEnded={s.howEnded} whereWinner={s.whereWinner}
              hasFirstServeError={s.demo.serveStep === 'second'} openServeAction={s.openServe}
              aceDetailsEnabled={s.aceDetails} dfDetailsEnabled={s.dfDetails} detailsDisabled={s.pique}
              onAceDetailsToggle={() => s.setAceDetails((v) => !v)} onDfDetailsToggle={() => s.setDfDetails((v) => !v)}
              onSelectHowEnded={s.onSelectHowEnded} onSelectFault={s.onSelectFault}
              onConfirmServe={s.onConfirmServe} onCancelServe={s.resetFlow}
              onSelectWhereWinner={s.onSelectWhereWinner} onBack={s.onBack} onCancel={s.resetFlow}
            />
          }
          onOpenSetSummary={() => s.flash('Demo: abriria Análise do Set.')}
          onPoint={s.onSelectCard}
          onSwipeUndo={s.undo} onUndoLastPoint={s.undo}
          onNavigateReport={() => s.flash('Demo: abriria o relatório.')}
          onRegisterAndExit={async () => s.closeDemo()}
        />
      </div>
      <div data-tour="scoring-footer" className="flex-shrink-0">
        <div data-tour="scoring-undo">
          <ActionBarView
            aceDetailsEnabled={s.aceDetails} onAceDetailsToggle={() => s.setAceDetails((v) => !v)}
            dfDetailsEnabled={s.dfDetails} onDfDetailsToggle={() => s.setDfDetails((v) => !v)}
            piqueEnabled={s.pique} onPiqueToggle={s.togglePique}
            secondServe={s.demo.serveStep === 'second'} serveStep={s.demo.serveStep}
            canUndo={s.demo.history.length > 0} canEdit fontScale={1} isFinished={false}
            onVoltar={s.undo} onFontSmaller={() => {}} onFontBigger={() => {}}
            onEditScore={() => s.flash('Demo: abriria Corrigir placar.')} onComment={() => s.flash('Demo: abriria Comentário.')}
            onStats={() => s.flash('Demo: abriria Estatísticas.')} onTimeline={() => s.flash('Demo: abriria Timeline.')}
            onShare={() => s.flash('Demo: abriria Compartilhar.')} onClose={s.closeDemo} canOpenTimeline canShare
          />
        </div>
      </div>
      <PiqueCourtModal isOpen={Boolean(s.pendingPique)} courtType={DEMO_MATCH.courtType} initialSide={s.piqueSide} actionLabel={s.piqueActionLabel} allowInvertSide={s.piqueAllowInvertSide} trigger={s.pendingPique} serveCourtSide={s.piqueServeCourtSide} isDoubles={false} serverName={s.demo.server === 1 ? DEMO_MATCH.player1.name : DEMO_MATCH.player2.name} receiverName={s.demo.server === 1 ? DEMO_MATCH.player2.name : DEMO_MATCH.player1.name} onRegister={s.onPiqueRegister} onCancel={s.onPiqueCancel} />
      <PiqueConfirmDialog open={s.piqueConfirmOpen} onConfirm={s.confirmEnablePique} onCancel={s.cancelEnablePique} portalContainer={hostRef.current} />
      {s.pendingWinner && (
        <PointDetailsModal
          winnerPlayerSide={s.pendingWinner} currentServer={s.scoreState.server}
          player1Name={DEMO_MATCH.player1.name} player2Name={DEMO_MATCH.player2.name}
          fontScale={1} howEnded={toDemoRallyTipo(s.howEnded)} whereWinner={toDemoRallySituacao(s.whereWinner)}
          portalContainer={hostRef.current}
          onConfirm={() => s.award(s.pendingWinner!, `Ponto ${s.pendingWinner === 'player1' ? 'Ana' : 'Lucas'}`)}
          onCancel={() => s.setPendingWinner(null)}
        />
      )}
      {s.tourStep && s.tourContent && s.tour && (
        <TourOverlay step={s.tourStep} index={s.tour.stepIndex} total={s.tourContent.steps.length} onPrevious={() => s.moveTour(-1)} onNext={() => s.moveTour(1)} onClose={s.closeDemo} />
      )}
      </div>
    </DemoPhoneFrame>
  );
}
