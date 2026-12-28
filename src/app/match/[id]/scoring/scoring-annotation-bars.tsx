'use client';

import dynamic from 'next/dynamic';
import { PointAnnotationBars } from '@/components/scoring/PointAnnotationBars';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import type { ServeInlineControlsState } from './use-serve-inline-controls';
import { usePiquePopupFlow } from './use-pique-popup-flow';

const PiqueCourtModal = dynamic(() => import('@/components/scoring/pique-court-modal').then((m) => m.PiqueCourtModal));

interface ScoringAnnotationBarsBlockProps {
  annotation: ScoringAnnotationFlow;
  serveControls?: ServeInlineControlsProps;
  serveOptions?: ServeInlineControlsState['options'];
  piqueOptions?: { piqueEnabled: boolean; onPiqueToggle: () => void };
  currentServer?: 'player1' | 'player2';
  courtType?: string | null;
}

export function ScoringAnnotationBarsBlock({
  annotation,
  serveControls,
  serveOptions,
  piqueOptions,
  currentServer = 'player1',
  courtType,
}: ScoringAnnotationBarsBlockProps) {
  const piqueFlow = usePiquePopupFlow({
    piqueEnabled: Boolean(piqueOptions?.piqueEnabled),
    annotation,
    serveControls,
    aceDetailsEnabled: serveOptions?.aceDetailsEnabled,
    dfDetailsEnabled: serveOptions?.dfDetailsEnabled,
    currentServer,
  });

  if (!annotation.isActive || annotation.isDetails) return null;

  const courtZone = annotation.flow.courtZone ?? undefined;

  const handleConfirmServe = (effect?: string, direction?: string) => {
    serveControls?.onConfirm(effect, direction, courtZone);
  };

  const handleCancelServe = () => {
    serveControls?.onCancel();
    annotation.cancelServe();
  };

  return (
    <>
      <PointAnnotationBars
        isDoubles={annotation.isDoubles}
        isSelectWinner={annotation.isSelectWinner}
        howEnded={annotation.flow.howEnded}
        whereWinner={annotation.flow.whereWinner}
        hasFirstServeError={annotation.hasFirstServeError}
        disabled={annotation.disabled}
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
        onSelectWhereWinner={annotation.selectWhereWinner}
        onBack={annotation.backToHowEnded}
        onCancel={() => {
          serveControls?.onCancel();
          annotation.cancelAnnotation();
        }}
      />
      {piqueFlow.isOpen && (
        <PiqueCourtModal
          isOpen={piqueFlow.isOpen}
          courtType={courtType ?? null}
          initialSide={piqueFlow.initialSide}
          actionLabel={piqueFlow.actionLabel}
          disabled={annotation.disabled}
          onRegister={piqueFlow.onRegister}
          onCancel={piqueFlow.onCancel}
        />
      )}
    </>
  );
}
