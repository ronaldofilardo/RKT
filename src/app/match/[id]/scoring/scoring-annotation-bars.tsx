'use client';

import dynamic from 'next/dynamic';
import { PointAnnotationBars } from '@/components/scoring/PointAnnotationBars';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import type { ServeInlineControlsState } from './use-serve-inline-controls';
import { usePiquePopupFlow, type PiquePopupFlow } from './use-pique-popup-flow';

const PiqueCourtModal = dynamic(() => import('@/components/scoring/pique-court-modal').then((m) => m.PiqueCourtModal));

interface ScoringAnnotationBarsBlockProps {
  annotation: ScoringAnnotationFlow;
  piqueFlow?: PiquePopupFlow;
  serveControls?: ServeInlineControlsProps;
  serveOptions?: ServeInlineControlsState['options'];
  piqueOptions?: { piqueEnabled: boolean; onPiqueToggle: () => void };
  currentServer?: 'player1' | 'player2';
  serverName?: string;
  receiverName?: string;
  courtType?: string | null;
}

export function ScoringAnnotationBarsBlock({
  annotation,
  piqueFlow: externalPiqueFlow,
  serveControls,
  serveOptions,
  piqueOptions,
  currentServer = 'player1',
  serverName,
  receiverName,
  courtType,
}: ScoringAnnotationBarsBlockProps) {
  const fallbackPiqueFlow = usePiquePopupFlow({
    piqueEnabled: Boolean(piqueOptions?.piqueEnabled),
    annotation,
    serveControls,
    aceDetailsEnabled: serveOptions?.aceDetailsEnabled,
    dfDetailsEnabled: serveOptions?.dfDetailsEnabled,
    currentServer,
  });
  const piqueFlow = externalPiqueFlow ?? fallbackPiqueFlow;

  if (!annotation.isActive || annotation.isDetails) return null;

  const courtZone = annotation.flow.courtZone ?? undefined;
  const handleConfirmServe = (effect?: string, direction?: string) => serveControls?.onConfirm(effect, direction, courtZone);
  const handleCancelServe = () => { serveControls?.onCancel(); annotation.cancelServe(); };

  return (
    <>
      <PointAnnotationBars
        isDoubles={annotation.isDoubles}
        isSelectWinner={annotation.isSelectWinner}
        howEnded={annotation.flow.howEnded}
        whereWinner={annotation.flow.whereWinner}
        hasFirstServeError={annotation.hasFirstServeError}
        disabled={annotation.disabled}
        isProcessing={annotation.isProcessing}
        openServeAction={serveControls?.openAction}
        aceDetailsEnabled={serveOptions?.aceDetailsEnabled}
        dfDetailsEnabled={serveOptions?.dfDetailsEnabled}
        detailsDisabled={Boolean(piqueOptions?.piqueEnabled)}
        onAceDetailsToggle={serveOptions?.onAceDetailsToggle}
        onDfDetailsToggle={serveOptions?.onDfDetailsToggle}
        onSelectHowEnded={piqueFlow.onSelectHowEnded}
        onSelectFault={piqueFlow.onSelectFault}
        onConfirmServe={handleConfirmServe}
        onCancelServe={handleCancelServe}
        onSelectWhereWinner={piqueFlow.onSelectWhereWinner}
        onBack={annotation.backToHowEnded}
        onCancel={() => { serveControls?.onCancel(); annotation.cancelAnnotation(); }}
      />
      {piqueFlow.isOpen && (
        <PiqueCourtModal
          isOpen={piqueFlow.isOpen}
          courtType={courtType ?? null}
          initialSide={piqueFlow.initialSide}
          actionLabel={piqueFlow.actionLabel}
          allowInvertSide={piqueFlow.allowInvertSide}
          trigger={piqueFlow.pendingTrigger}
          serveCourtSide={piqueFlow.serveCourtSide}
          serveSideOverride={piqueFlow.serveSideOverride}
          onServeSideOverrideChange={piqueFlow.onServeSideOverrideChange}
          isDoubles={piqueFlow.isDoubles}
          isDecidingPoint={piqueFlow.isDecidingPoint}
          serverName={serverName}
          receiverName={receiverName}
          disabled={annotation.disabled}
          onRegister={piqueFlow.onRegister}
          onCancel={piqueFlow.onCancel}
        />
      )}
    </>
  );
}
