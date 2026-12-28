'use client';

import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import { usePiquePopupFlow, type PiquePopupFlow } from './use-pique-popup-flow';

export interface ScoringAnnotationWithPique extends ScoringAnnotationFlow {
  piqueFlow: PiquePopupFlow;
}

/**
 * Wrapper fino que conecta a Opção A do modo Quique às ações de anotação
 * sem acoplar `useScoringAnnotationFlow` ao popup da quadra.
 */
export function useScoringAnnotationWithPique(params: {
  annotation: ScoringAnnotationFlow;
  piqueEnabled: boolean;
  serveControls: ServeInlineControlsProps;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  currentServer: 'player1' | 'player2';
}): ScoringAnnotationWithPique {
  const { annotation, piqueEnabled, serveControls, aceDetailsEnabled, dfDetailsEnabled, currentServer } = params;
  const piqueFlow = usePiquePopupFlow({
    piqueEnabled,
    annotation,
    serveControls,
    aceDetailsEnabled,
    dfDetailsEnabled,
    currentServer,
  });

  return {
    ...annotation,
    selectWhereWinner: piqueFlow.onSelectWhereWinner,
    selectWinnerFromCard: piqueFlow.onSelectWinnerFromCard,
    piqueFlow,
  };
}
