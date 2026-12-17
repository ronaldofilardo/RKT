'use client';

import { ActionBar } from '@/components/scoring/ActionBar';
import { AnnotationSessionPanel } from '@/components/scoring/AnnotationSessionPanel';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import type { ServeInlineControlsState } from './use-serve-inline-controls';

interface ScoringPageControlsProps {
  state: ScoringPageState;
  handlers: ScoringPageEffects;
  derived: ScoringPageDerived;
  matchId: string;
  serveOptions: ServeInlineControlsState['options'];
  piqueOptions?: { piqueEnabled: boolean; onPiqueToggle: () => void };
  onShare?: () => void;
  onClose?: () => void;
  onTimeline?: () => void;
  canShare?: boolean;
}

function resolveTimelineAvailability(
  state: ScoringPageState,
  derived: ScoringPageDerived,
): { enabled: boolean; tooltip: string } {
  const hasPoints = (derived.timelinePoints?.length ?? 0) > 0 || (state.pointsHistory?.length ?? 0) > 0;
  if (!state.isOnline) return { enabled: false, tooltip: 'Timeline indisponível no modo offline' };
  if (state.syncStatus !== 'synced') return { enabled: false, tooltip: 'Aguarde a sincronização dos pontos' };
  if (derived.isSetupNeeded) return { enabled: false, tooltip: 'Defina o sacador para ver a timeline' };
  if (state.serveErrorState.serveStep === 'second') return { enabled: false, tooltip: 'Finalize o 2º saque antes de abrir a timeline' };
  if (derived.isProcessingPoint) return { enabled: false, tooltip: 'Aguarde o registro do ponto' };
  if (!hasPoints) return { enabled: false, tooltip: 'Registre ao menos um ponto para ver a timeline' };
  return { enabled: true, tooltip: 'Ver timeline da partida' };
}

export function ScoringPageControls({
  state, handlers, derived, matchId, serveOptions, piqueOptions, onShare, onClose, onTimeline, canShare,
}: ScoringPageControlsProps) {
  const { fontScale, serveErrorState, sessionIdRef, sessionActive, setFontScale } = state;
  const { returnToPreviousScreen, abandonCurrentSession } = handlers;
  const { canUndo, isFinished, isProcessingPoint } = derived;
  const timeline = resolveTimelineAvailability(state, derived);

  return (
    <>
      <ActionBar
        secondServe={false}
        serveStep={serveErrorState.serveStep}
        canUndo={canUndo}
        canEdit={!isFinished}
        fontScale={fontScale}
        isFinished={isFinished}
        isProcessing={isProcessingPoint}
        {...serveOptions}
        piqueEnabled={piqueOptions?.piqueEnabled}
        onPiqueToggle={piqueOptions?.onPiqueToggle}
        onVoltar={returnToPreviousScreen}
        onShare={onShare}
        onClose={onClose}
        onTimeline={onTimeline}
        canOpenTimeline={timeline.enabled}
        timelineTooltip={timeline.tooltip}
        canShare={canShare}
        onFontSmaller={() => setFontScale((f) => Math.max(0.6, f - 0.1))}
        onFontBigger={() => setFontScale((f) => Math.min(2, f + 0.1))}
        onEditScore={() => state.open('edit-score')}
        onComment={
          process.env.NEXT_PUBLIC_COMMENT_FEATURE === 'true'
            ? () => state.open('comment')
            : undefined
        }
      />

      {sessionIdRef.current && (
        <AnnotationSessionPanel
          sessionId={sessionIdRef.current}
          matchId={matchId}
          isActive={sessionActive}
          onStart={() => state.setSessionActive(true)}
          onPause={() => state.setSessionActive(false)}
          onEnd={async () => {
            await abandonCurrentSession();
            state.setSessionActive(false);
          }}
          annotatorCount={1}
        />
      )}
    </>
  );
}
