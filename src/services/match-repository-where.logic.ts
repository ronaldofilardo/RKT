import type { MatchState } from '@/schemas/contracts';
import { buildCircleTemplateCondition } from './match-repository-circle.logic';
import { buildAthleteParticipantCondition } from './match-repository-participant.logic';
import { isNonCtContextId } from './match-ct-id.logic';

export interface MatchListScope {
  /** ADMIN/SUPORTE: sem restrição de criador ou CT. */
  unrestricted?: boolean;
  /** Gestor: usuários-membros ativos do CT (para ver derivadas anotadas por eles). */
  ctMemberUserIds?: readonly string[];
  /** Anotador/Espectador autônomo: inclui partidas em que atuou como anotador. */
  includeAnnotatedByUser?: boolean;
}

export interface BuildMatchWhereParams {
  state?: string | null;
  createdByUserId: string;
  contextId?: string | null;
  scope?: MatchListScope | null;
  assignedCoachId?: string | null;
  athletePlayerId?: string | null;
  followedPlayerIds?: readonly string[] | null;
  guardianOfPlayerIds?: readonly string[] | null;
}

function buildScopeOrConditions(
  isGestorScope: boolean,
  createdByUserId: string,
  contextId?: string | null,
  scope?: MatchListScope | null,
): Record<string, unknown>[] {
  const orConditions: Record<string, unknown>[] = [];
  if (isGestorScope) {
    orConditions.push(contextId && !isNonCtContextId(contextId) ? { ctId: contextId } : { createdByUserId });
    orConditions.push({
      sourceMatchId: { not: null },
      createdByUserId: { in: [...(scope?.ctMemberUserIds ?? [])] },
    });
  } else if (isNonCtContextId(contextId)) {
    orConditions.push({ ctId: null, createdByUserId });
  } else if (contextId) {
    orConditions.push({ ctId: contextId, createdByUserId });
  } else {
    orConditions.push({ createdByUserId });
  }
  if (scope?.includeAnnotatedByUser) {
    orConditions.push({ annotationSessions: { some: { annotatorUserId: createdByUserId } } });
  }
  return orConditions;
}

export function buildMatchListWhere({
  state,
  createdByUserId,
  contextId,
  scope,
  assignedCoachId,
  athletePlayerId,
  followedPlayerIds,
  guardianOfPlayerIds,
}: BuildMatchWhereParams): Record<string, unknown> {
  const base: Record<string, unknown> = {
    deletedAt: null,
    ...(state ? { state: state as MatchState } : {}),
  };

  if (scope?.unrestricted) return { ...base, isPublicTemplate: false, isTemplate: false };
  const isGestorScope = Boolean(scope?.ctMemberUserIds && scope.ctMemberUserIds.length > 0);
  const orConditions = buildScopeOrConditions(isGestorScope, createdByUserId, contextId, scope);
  const ctxFilter: Record<string, unknown> = !contextId ? {} : isNonCtContextId(contextId) ? { ctId: null } : { ctId: contextId };

  const ownTemplates = { isTemplate: true, createdByUserId, ...ctxFilter };
  const circleTemplates = buildCircleTemplateCondition({
    createdByUserId, athletePlayerId, followedPlayerIds, guardianOfPlayerIds,
  });

  const nonTemplate: Record<string, unknown>[] = orConditions.map((c) => ({ ...c, isPublicTemplate: false, isTemplate: false }));
  const participantCond = !isGestorScope ? buildAthleteParticipantCondition(athletePlayerId) : null;
  if (participantCond) nonTemplate.push(participantCond);

  const templates: Record<string, unknown>[] = circleTemplates ? [ownTemplates, circleTemplates] : [ownTemplates];

  if (assignedCoachId) {
    const assignedCond = {
      assignedCoachId,
      annotations: { none: { createdByUserId: assignedCoachId, deletedAt: null, state: { not: 'CANCELLED' } } },
    };
    return { ...base, OR: [...nonTemplate, ...templates, assignedCond] };
  }

  return { ...base, OR: [...nonTemplate, ...templates] };
}

