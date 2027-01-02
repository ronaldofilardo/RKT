import type { ServePiqueMeta } from '@/components/scoring/serve-inline.types';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringPageEffects } from './use-scoring-page-chrome';

export function hasServeMeta(meta?: ServePiqueMeta): meta is ServePiqueMeta {
  return Boolean(meta && (meta.effect || meta.direction || meta.courtSide));
}

export function buildServeMetaProps(meta?: ServePiqueMeta): ServePiqueMeta {
  return {
    ...(meta?.effect ? { effect: meta.effect } : {}),
    ...(meta?.direction ? { direction: meta.direction } : {}),
    ...(meta?.courtSide ? { courtSide: meta.courtSide } : {}),
  };
}

export function callRecordAce(
  handlers: Pick<ScoringPageEffects, 'recordAceDirectly'>,
  courtZone?: CourtZone,
  meta?: ServePiqueMeta,
): void {
  if (hasServeMeta(meta)) handlers.recordAceDirectly(courtZone, meta.effect, meta.direction, meta.courtSide);
  else handlers.recordAceDirectly(courtZone);
}

export function callRecordDirectError(
  handlers: Pick<ScoringPageEffects, 'recordDirectServeError'>,
  errorType: 'out' | 'net',
  step: 'first' | 'second',
  courtZone?: CourtZone,
  meta?: ServePiqueMeta,
): void {
  if (hasServeMeta(meta)) handlers.recordDirectServeError(errorType, step, courtZone, meta.effect, meta.direction, meta.courtSide);
  else handlers.recordDirectServeError(errorType, step, courtZone);
}

export function callConfirmServe(
  kind: 'ace' | 'double-fault',
  handlers: Pick<ScoringPageEffects, 'confirmServerEffect' | 'confirmServeError'>,
  effect?: string,
  direction?: string,
  courtZone?: CourtZone,
  courtSide?: 'deuce' | 'ad',
): void {
  const fn = kind === 'ace' ? handlers.confirmServerEffect : handlers.confirmServeError;
  if (courtSide) fn(effect, direction, courtZone, courtSide);
  else fn(effect, direction, courtZone);
}
