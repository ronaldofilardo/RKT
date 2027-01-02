import { notifyCoachAssigned } from '@/services/notification-create.logic';

interface AssignCoachesTxParams {
  match: any;
  targetId: string;
  targetCtId?: string | null;
  primaryCoachId: string;
  targetCoachIds: string[];
  eligibleGuardianIds?: string[];
  actorUserId: string;
  actorName: string;
  ctId: string;
}

async function syncMatchAssignedCoaches(
  tx: any,
  params: Pick<AssignCoachesTxParams, 'targetId' | 'targetCtId' | 'targetCoachIds' | 'eligibleGuardianIds' | 'actorUserId' | 'ctId'>,
) {
  const { targetId, targetCtId, targetCoachIds, eligibleGuardianIds, actorUserId, ctId } = params;
  if (!tx.matchAssignedCoach) return;

  let deleteWhere: Record<string, unknown> = { matchId: targetId, coachId: { notIn: targetCoachIds } };
  if (targetCtId === null && tx.membership?.findMany) {
    const clubMembers = await tx.membership.findMany({ where: { ctId }, select: { userId: true } });
    const scopedIds = [
      ...(Array.isArray(clubMembers) ? clubMembers.map((m: { userId: string }) => m.userId) : []),
      ...(eligibleGuardianIds ?? []),
    ];
    deleteWhere = { matchId: targetId, coachId: { in: scopedIds, notIn: targetCoachIds } };
  }

  await tx.matchAssignedCoach.deleteMany({ where: deleteWhere });
  for (const coachId of targetCoachIds) {
    await tx.matchAssignedCoach.upsert({
      where: { MatchAssignedCoach_matchId_coachId_key: { matchId: targetId, coachId } },
      update: {},
      create: { matchId: targetId, coachId, assignedBy: actorUserId },
    });
  }
}

async function syncOfficialFlags(
  tx: any,
  targetId: string,
  ctId: string,
  targetCtId: string | null | undefined,
  targetCoachIds: string[],
) {
  if (typeof tx.match.updateMany !== 'function') return;
  const ctFilter = targetCtId === null ? { ctId } : { OR: [{ ctId }, { ctId: null }] };
  await tx.match.updateMany({
    where: { sourceMatchId: targetId, ...ctFilter, createdByUserId: { notIn: targetCoachIds }, deletedAt: null },
    data: { isOfficialClubAnnotation: false },
  });
  await tx.match.updateMany({
    where: { sourceMatchId: targetId, ...ctFilter, createdByUserId: { in: targetCoachIds }, deletedAt: null },
    data: { isOfficialClubAnnotation: true },
  });
}

export async function executeMatchCoachAssignmentTx(
  tx: any,
  { match, targetId, targetCtId, primaryCoachId, targetCoachIds, eligibleGuardianIds, actorUserId, actorName, ctId }: AssignCoachesTxParams,
) {
  const isExternalTemplate = targetCtId === null;
  const res = isExternalTemplate
    ? { id: targetId, assignedCoachId: primaryCoachId }
    : await tx.match.update({ where: { id: targetId }, data: { assignedCoachId: primaryCoachId } });

  await syncMatchAssignedCoaches(tx, { targetId, targetCtId, targetCoachIds, eligibleGuardianIds, actorUserId, ctId });
  await syncOfficialFlags(tx, targetId, ctId, targetCtId, targetCoachIds);

  await tx.auditLog.create({
    data: {
      actorUserId,
      action: 'MATCH_COACH_ASSIGNED',
      resourceType: 'Match',
      resourceId: targetId,
      ctId,
      meta: { coachUserId: primaryCoachId, coachUserIds: targetCoachIds },
    },
  });

  for (const coachId of targetCoachIds) {
    await notifyCoachAssigned({ ...match, id: targetId }, coachId, actorName, tx);
  }
  return res;
}
