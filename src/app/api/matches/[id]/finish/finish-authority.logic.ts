import type { Actor } from '@/core/access';

export interface FinishTargetMatch {
  id: string;
  state: string;
  createdByUserId: string | null;
  ctId: string | null;
  isTemplate: boolean | null;
  isPublicTemplate: boolean | null;
  eventScope: string | null;
  sourceMatchId: string | null;
  sourceMatch?: {
    ctId: string | null;
    createdByUserId: string | null;
    isPublicTemplate: boolean | null;
    eventScope: string | null;
  } | null;
}

export interface FinishAuthority {
  canFinish: boolean;
  shouldCascade: boolean;
}

function getActiveGestorCtIds(actor: Actor | null | undefined): string[] {
  return (actor?.memberships ?? [])
    .filter((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')
    .map((m) => m.ctId)
    .filter((ctId): ctId is string => Boolean(ctId));
}

function isPublicPoolMatch(match: FinishTargetMatch): boolean {
  return Boolean(
    match.isPublicTemplate ||
    match.sourceMatch?.isPublicTemplate ||
    match.eventScope === 'PUBLIC' ||
    match.sourceMatch?.eventScope === 'PUBLIC',
  );
}

export function resolveFinishAuthority(
  match: FinishTargetMatch,
  actor: Actor | null | undefined,
  userId: string | undefined,
): FinishAuthority {
  const isOwnerOfTarget = Boolean(userId && match.createdByUserId === userId);
  const rootCreatorId = match.sourceMatch?.createdByUserId ?? match.createdByUserId;
  const isCreatorOfRoot = Boolean(userId && rootCreatorId === userId);
  const publicPool = isPublicPoolMatch(match);
  const matchCtId = match.ctId ?? match.sourceMatch?.ctId ?? null;
  const isClubGestor = Boolean(matchCtId && getActiveGestorCtIds(actor).includes(matchCtId) && !publicPool);

  return {
    canFinish: isOwnerOfTarget || isCreatorOfRoot || isClubGestor,
    shouldCascade: (isCreatorOfRoot || isClubGestor) && !publicPool,
  };
}
