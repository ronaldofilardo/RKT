import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';
import type { PiqueTriggerDescriptor } from '@/components/scoring/pique-action-label.logic';
import type { PiqueRegisterMeta } from '@/components/scoring/pique-court-modal';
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
  zone: CourtZone | null;
  meta?: PiqueRegisterMeta;
  annotation: ScoringAnnotationFlow;
  serveControls?: ServeInlineControlsProps;
  aceDetailsEnabled: boolean;
  dfDetailsEnabled: boolean;
}): void {
  const { current, zone, meta, annotation, serveControls, aceDetailsEnabled, dfDetailsEnabled } = params;
  if (!current) return;
  const serveMeta = meta ? { effect: meta.effect, direction: meta.direction, courtSide: meta.serveCourtSide } : undefined;
  if (current.kind === 'fault') {
    annotation.setErrorOutcome?.(null);
    annotation.setCourtZone(dfDetailsEnabled ? zone : null);
    serveControls?.onAction(current.faultType, zone ?? undefined, serveMeta);
    return;
  }
  if (current.option === 'ACE') {
    annotation.setErrorOutcome?.(null);
    annotation.setCourtZone(aceDetailsEnabled ? zone : null);
    annotation.selectHowEnded('ACE', zone ?? undefined, serveMeta);
    return;
  }
  annotation.setErrorOutcome?.(meta?.errorOutcome ?? null);
  annotation.setCourtZone(zone);
  annotation.selectHowEnded(current.option);
}
