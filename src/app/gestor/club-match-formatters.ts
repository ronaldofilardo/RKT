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

export function getStateBadge(state: string): string {
  if (state === 'FINISHED') return 'bg-telemetry-volt/20 text-telemetry-volt';
  if (state === 'IN_PROGRESS') return 'bg-telemetry-alert/20 text-telemetry-alert animate-pulse';
  return 'bg-telemetry-elevated/40 text-telemetry-text-muted';
}

export function getStateLabel(state: string): string {
  if (state === 'FINISHED') return 'Finalizada';
  if (state === 'IN_PROGRESS') return 'Em andamento';
  if (state === 'SCHEDULED') return 'Agendada';
  return state;
}

export function opensLiveView(state: string): boolean {
  return state === 'IN_PROGRESS' || state === 'SCHEDULED';
}