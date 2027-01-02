import type { ClubMatchItem } from './types';

export function deriveClubMatchActionFlags(params: {
  match: ClubMatchItem;
  isManager: boolean;
  isCreator: boolean;
  isClubOwned?: boolean;
  isPrivateOrCircle?: boolean;
  canAnnotate?: boolean;
  isAnnotateInProgress?: boolean;
  canFinish?: boolean;
  hasOnAssign: boolean;
  hasOnAnnotate: boolean;
  hasOnFinish: boolean;
  hasOnEditInfo?: boolean;
  hasOnDelete: boolean;
  hasOnDeleteRequest: boolean;
}) {
  const { match: m, isManager, isCreator, isClubOwned = true, isPrivateOrCircle = false, canAnnotate, isAnnotateInProgress, canFinish } = params;
  const isUnfinished = m.state !== 'FINISHED' && m.state !== 'CANCELLED';
  const showAssign = isPrivateOrCircle
    ? params.hasOnAssign && isManager && isCreator
    : params.hasOnAssign && (isManager || !m.sourceMatchId);
  return {
    isUnfinished,
    continuing: isAnnotateInProgress ?? m.state === 'IN_PROGRESS',
    showAssign,
    showAnnotate: params.hasOnAnnotate && (isManager || isCreator) && (canAnnotate ?? isUnfinished),
    showFinish: params.hasOnFinish && Boolean(canFinish),
    showEdit: Boolean(params.hasOnEditInfo) && isClubOwned,
    showDelete: isManager && isClubOwned && params.hasOnDelete,
    showDeleteRequest: !isManager && isCreator && params.hasOnDeleteRequest,
  };
}
