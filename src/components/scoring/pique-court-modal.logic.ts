import type { CourtConstraintTrigger, ServeCourtSide } from '@/core/scoring/court-allowed-zone.types';

export function isErrorPiqueTrigger(trigger: CourtConstraintTrigger | null): boolean {
  return trigger?.kind === 'how-ended' && (trigger.option === 'ERRO_FORCADO' || trigger.option === 'ERRO_NAO_FORCADO');
}

export function isServePiqueTrigger(trigger: CourtConstraintTrigger | null): boolean {
  return trigger?.kind === 'fault' || (trigger?.kind === 'how-ended' && trigger.option === 'ACE');
}

export function resolveEffectiveServeSide(
  isDecidingPoint: boolean,
  serveSideOverride: ServeCourtSide | null,
  serveCourtSide: ServeCourtSide,
): ServeCourtSide {
  return isDecidingPoint && serveSideOverride ? serveSideOverride : serveCourtSide;
}

export function formatPiqueSideBadge(
  side: 'server' | 'receiver',
  serverName?: string,
  receiverName?: string,
): string {
  const roleLabel = side === 'receiver' ? 'recebedor' : 'sacador';
  const activeName = side === 'receiver' ? receiverName : serverName;
  return activeName ? `${activeName} · ${roleLabel}` : `Metade ${roleLabel}`;
}
