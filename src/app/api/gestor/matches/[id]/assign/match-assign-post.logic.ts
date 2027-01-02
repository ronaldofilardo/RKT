import { prisma } from '@/lib/prisma';
import { ApiError, NotFoundError } from '@/lib/errors';
import { executeMatchCoachAssignmentTx } from './match-assign.logic';
import { buildAssignTargetScope, canGestorAssignTargetMatch, isPrivateOrCircleMatch } from './match-assign-scope.logic';
import { loadActiveCoachMemberships } from './match-assign-loader.logic';
import { loadMatchAssignableGuardians, type AssignableGuardianCandidate } from './match-assign-guardians.logic';

const ASSIGN_MATCH_INCLUDE = {
  player1: true,
  player2: true,
  player1Partner: true,
  player2Partner: true,
  sourceMatch: { select: { id: true, ctId: true, createdByUserId: true, visibility: true, eventScope: true } },
} as const;

export async function loadMatchForAssign(matchId: string) {
  const match = await prisma.match.findUnique({ where: { id: matchId }, include: ASSIGN_MATCH_INCLUDE });
  if (!match || match.deletedAt) throw new NotFoundError('Match', matchId);
  return match;
}

export async function assertCanAssignTarget(
  targetScope: ReturnType<typeof buildAssignTargetScope>,
  ctId: string,
  actorUserId: string,
) {
  const allowed = await canGestorAssignTargetMatch(targetScope, ctId, actorUserId);
  if (allowed) return;
  const message = isPrivateOrCircleMatch(targetScope)
    ? 'Apenas o gestor criador pode designar anotadores nesta partida'
    : 'Partida não pertence à Academia do gestor';
  throw new ApiError('FORBIDDEN', { message }, 403);
}

function validateTargetAnnotators(
  targetCoachIds: string[],
  activeMemberUserIds: Set<string>,
  guardians: AssignableGuardianCandidate[],
) {
  const guardianById = new Map(guardians.map((g) => [g.userId, g]));
  for (const id of targetCoachIds) {
    if (activeMemberUserIds.has(id)) continue;
    const guardian = guardianById.get(id);
    if (guardian?.eligible) continue;
    if (guardian) {
      throw new ApiError('FORBIDDEN', { message: 'Responsável com conta básica não pode ser designado para anotar' }, 403);
    }
    throw new ApiError('FORBIDDEN', { message: 'Anotador não pertence à Academia do gestor' }, 403);
  }
}

export async function executeGestorMatchAssignPost(params: {
  matchId: string;
  ctId: string;
  targetCoachIds: string[];
  actorUserId: string;
  actorName: string;
}) {
  const { matchId, ctId, targetCoachIds, actorUserId, actorName } = params;
  const [match, coachMemberships] = await Promise.all([
    loadMatchForAssign(matchId),
    loadActiveCoachMemberships(targetCoachIds, ctId),
  ]);

  const targetId = match.sourceMatchId ?? matchId;
  const targetScope = buildAssignTargetScope(match);
  await assertCanAssignTarget(targetScope, ctId, actorUserId);

  const guardians = isPrivateOrCircleMatch(targetScope)
    ? await loadMatchAssignableGuardians(targetScope.participantPlayerIds ?? [], ctId)
    : [];
  const activeMemberUserIds = new Set(coachMemberships.map((m) => m.userId));
  validateTargetAnnotators(targetCoachIds, activeMemberUserIds, guardians);

  const primaryCoachId = targetCoachIds[0];
  const eligibleGuardianIds = guardians.filter((g) => g.eligible).map((g) => g.userId);
  const updated = await prisma.$transaction(async (tx: any) =>
    executeMatchCoachAssignmentTx(tx, {
      match, targetId, targetCtId: targetScope.ctId, primaryCoachId, targetCoachIds,
      eligibleGuardianIds, actorUserId, actorName, ctId,
    }),
  );

  return { matchId: updated.id, assignedCoachId: updated.assignedCoachId, assignedCoachIds: targetCoachIds };
}
