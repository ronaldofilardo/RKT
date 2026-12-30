import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';
import type { PiqueTriggerDescriptor } from '@/components/scoring/pique-action-label.logic';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import { deriveCourtSide, type CourtSide } from './derive-court-side.logic';

export type PendingPiqueTrigger =
  | { kind: 'how-ended'; option: HowPointEnded }
  | { kind: 'fault'; faultType: 'out' | 'net' };

export function toPiqueLabelTrigger(pending: PendingPiqueTrigger | null): PiqueTriggerDescriptor | null {
  return pending;
}

export function resolvePendingPiqueSide(pending: PendingPiqueTrigger | null, currentServer: 'player1' | 'player2'): CourtSide {
  return deriveCourtSide({
    howEnded: pending?.kind === 'fault' ? 'SERVE_FAULT' : (pending?.option ?? null),
    faultType: pending?.kind === 'fault' ? pending.faultType : undefined,
    whereWinner: null, step: 'how-ended', winner: 'player1', currentServer,
  });
}

export function applyPiqueRegister(params: {
  current: PendingPiqueTrigger | null;
  zone: CourtZone;
  annotation: ScoringAnnotationFlow;
  serveControls?: ServeInlineControlsProps;
  aceDetailsEnabled: boolean;
  dfDetailsEnabled: boolean;
}): void {
  const { current, zone, annotation, serveControls, aceDetailsEnabled, dfDetailsEnabled } = params;
  if (!current) return;
  if (current.kind === 'fault') {
    annotation.setCourtZone(dfDetailsEnabled ? zone : null);
    serveControls?.onAction(current.faultType, zone);
    return;
  }
  if (current.option === 'ACE') {
    annotation.setCourtZone(aceDetailsEnabled ? zone : null);
    annotation.selectHowEnded('ACE', zone);
    return;
  }
  annotation.setCourtZone(zone);
  annotation.selectHowEnded(current.option);
}
