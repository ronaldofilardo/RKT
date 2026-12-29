import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';

export interface RowAnnotateAction {
  canAnnotate: boolean;
  target: ClubMatchItem;
  isInProgress: boolean;
}

export function resolveRowAnnotateAction(
  group: ClubMatchGroup,
  fallbackMatch: ClubMatchItem,
  currentUserId?: string,
): RowAnnotateAction {
  if (!currentUserId) {
    const target = group.template ?? fallbackMatch;
    const canAnnotate = fallbackMatch.state !== 'FINISHED' && fallbackMatch.state !== 'CANCELLED';
    return { canAnnotate, target, isInProgress: fallbackMatch.state === 'IN_PROGRESS' };
  }

  const myAnnotation = group.matches.find((item) => item.createdByUserId === currentUserId);
  if (myAnnotation) {
    if (myAnnotation.state === 'FINISHED' || myAnnotation.state === 'CANCELLED') {
      return { canAnnotate: false, target: myAnnotation, isInProgress: false };
    }
    return {
      canAnnotate: true,
      target: myAnnotation,
      isInProgress: myAnnotation.state === 'IN_PROGRESS',
    };
  }

  const target = group.template ?? fallbackMatch;
  const canAnnotate = target.state !== 'FINISHED' && target.state !== 'CANCELLED';
  return { canAnnotate, target, isInProgress: false };
}

export function getStateBadge(state: string, liveActivity?: ClubMatchItem['liveActivity']): string {
  if (state === 'FINISHED') return 'bg-telemetry-volt/20 text-telemetry-volt';
  if (state === 'IN_PROGRESS') {
    const pulse = liveActivity?.status === 'LIVE_ACTIVE' ? ' motion-safe:animate-pulse' : '';
    return `bg-telemetry-alert/20 text-telemetry-alert${pulse}`;
  }
  return 'bg-telemetry-elevated/40 text-telemetry-text-muted';
}

export function getStateLabel(state: string): string {
  if (state === 'FINISHED') return 'Finalizada';
  if (state === 'IN_PROGRESS') return 'Em andamento';
  if (state === 'SCHEDULED') return 'Agendada';
  return state;
}

export interface AnnotationViewControls {
  showLive: boolean;
  showStats: boolean;
}

export function resolveAnnotationViewControls(
  match: Pick<ClubMatchItem, 'state' | 'createdByUserId' | 'isTemplate' | 'isPublicTemplate'>,
  currentUserId?: string,
): AnnotationViewControls {
  if (match.isTemplate || match.isPublicTemplate) {
    return { showLive: false, showStats: false };
  }
  if (match.state === 'IN_PROGRESS') {
    const isOwnAnnotation = Boolean(currentUserId && match.createdByUserId === currentUserId);
    return { showLive: !isOwnAnnotation, showStats: true };
  }
  if (match.state === 'FINISHED') {
    return { showLive: false, showStats: true };
  }
  return { showLive: false, showStats: false };
}

export function canFinishClubMatchGroup(
  group: ClubMatchGroup,
  currentUserId: string | undefined,
  isManager: boolean,
  isReadOnly: boolean,
): boolean {
  if (isReadOnly) return false;
  const root = group.template ?? group.matches[0];
  if (!root) return false;
  const isCreator = currentUserId ? root.createdByUserId === currentUserId : false;
  if (!isManager && !isCreator) return false;
  const hasOpenTemplate = Boolean(
    group.template && group.template.state !== 'FINISHED' && group.template.state !== 'CANCELLED',
  );
  const hasOpenMatch = group.matches.some(
    (item) => item.state === 'SCHEDULED' || item.state === 'IN_PROGRESS',
  );
  return hasOpenTemplate || hasOpenMatch;
}