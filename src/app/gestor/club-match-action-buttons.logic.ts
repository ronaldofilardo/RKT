import type { ClubMatchItem } from './types';

export function deriveClubMatchActionFlags(params: {
  match: ClubMatchItem;
  isManager: boolean;
  isCreator: boolean;
  isClubOwned?: boolean;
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
  const { match: m, isManager, isCreator, isClubOwned = true, canAnnotate, isAnnotateInProgress, canFinish } = params;
  const isUnfinished = m.state !== 'FINISHED' && m.state !== 'CANCELLED';
  return {
    isUnfinished,
    continuing: isAnnotateInProgress ?? m.state === 'IN_PROGRESS',
    showAssign: params.hasOnAssign && (isManager || !m.sourceMatchId),
    showAnnotate: params.hasOnAnnotate && (isManager || isCreator) && (canAnnotate ?? isUnfinished),
    showFinish: params.hasOnFinish && Boolean(canFinish),
    showEdit: Boolean(params.hasOnEditInfo) && isClubOwned,
    showDelete: isManager && isClubOwned && params.hasOnDelete,
    showDeleteRequest: !isManager && isCreator && params.hasOnDeleteRequest,
  };
}
