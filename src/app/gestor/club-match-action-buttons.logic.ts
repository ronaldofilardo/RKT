import type { ClubMatchItem } from './types';

interface ActionFlagsParams {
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
}

function resolveShowAssign(params: ActionFlagsParams, isPrivateOrCircle: boolean): boolean {
  if (!params.hasOnAssign) return false;
  if (isPrivateOrCircle) return params.isManager && params.isCreator;
  return params.isManager || !params.match.sourceMatchId;
}

function resolveShowAnnotate(params: ActionFlagsParams, isUnfinished: boolean): boolean {
  if (!params.hasOnAnnotate) return false;
  if (!params.isManager && !params.isCreator) return false;
  return params.canAnnotate ?? isUnfinished;
}

function resolveManageFlags(params: ActionFlagsParams, isClubOwned: boolean) {
  return {
    showEdit: Boolean(params.hasOnEditInfo) && isClubOwned,
    showDelete: params.isManager && isClubOwned && params.hasOnDelete,
    showDeleteRequest: !params.isManager && params.isCreator && params.hasOnDeleteRequest,
  };
}

export function deriveClubMatchActionFlags(params: ActionFlagsParams) {
  const { match: m, isClubOwned = true, isPrivateOrCircle = false } = params;
  const isUnfinished = m.state !== 'FINISHED' && m.state !== 'CANCELLED';
  return {
    isUnfinished,
    continuing: params.isAnnotateInProgress ?? m.state === 'IN_PROGRESS',
    showAssign: resolveShowAssign(params, isPrivateOrCircle),
    showAnnotate: resolveShowAnnotate(params, isUnfinished),
    showFinish: params.hasOnFinish && Boolean(params.canFinish),
    ...resolveManageFlags(params, isClubOwned),
  };
}
