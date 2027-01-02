export interface GuardianDependentMatchItem {
  id: string;
  dependentPlayerId: string;
  dependentName: string;
  opponentName: string;
  format: string;
  state: string;
  scheduledAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  createdByName: string;
  createdByUserId: string | null;
  annotatorName: string;
  trainingCenterName: string | null;
  visibility: string;
  eventScope: string;
  isTemplate: boolean;
  sourceMatchId: string | null;
  annotateTargetId: string;
  myAnnotationId: string | null;
  myAnnotationState: string | null;
  isDesignatedToMe: boolean;
}

interface MatchRowPlayer { id: string; name: string; }
interface AssignedCoachRef { coachId: string; }
interface RawGuardianMatchRow {
  id: string; state: string; format: string; visibility: string; eventScope: string;
  isTemplate: boolean; sourceMatchId: string | null;
  scheduledAt: Date | null; startedAt: Date | null; finishedAt: Date | null; createdAt: Date;
  createdByUserId: string | null; assignedCoachId?: string | null;
  assignedCoaches?: AssignedCoachRef[] | null;
  sourceMatch?: { assignedCoachId?: string | null; assignedCoaches?: AssignedCoachRef[] | null } | null;
  player1Id: string; player2Id: string; player1PartnerId: string | null; player2PartnerId: string | null;
  player1: MatchRowPlayer; player2: MatchRowPlayer;
  player1Partner: MatchRowPlayer | null; player2Partner: MatchRowPlayer | null;
  createdByUser: { id: string; name: string } | null;
  assignedCoach: { id: string; name: string } | null;
  ct: { id: string; name: string } | null;
}

const joinNames = (p: MatchRowPlayer, partner: MatchRowPlayer | null) => (partner ? `${p.name} / ${partner.name}` : p.name);
const toIso = (value: Date | null) => (value ? value.toISOString() : null);

function isUserDesignatedOnMatch(m: RawGuardianMatchRow, userId: string): boolean {
  if (m.assignedCoachId === userId || m.sourceMatch?.assignedCoachId === userId) return true;
  if (m.assignedCoaches?.some((ac) => ac.coachId === userId)) return true;
  return Boolean(m.sourceMatch?.assignedCoaches?.some((ac) => ac.coachId === userId));
}

export function mapGuardianMatchRow(
  m: RawGuardianMatchRow,
  guardianUserId: string,
  dependentMap: Map<string, string>,
  byRoot: Map<string, { id: string; sourceMatchId: string | null; state: string }>,
): GuardianDependentMatchItem {
  const isSide1 = dependentMap.has(m.player1Id) || Boolean(m.player1PartnerId && dependentMap.has(m.player1PartnerId));
  const matchedId = [m.player1Id, m.player1PartnerId, m.player2Id, m.player2PartnerId]
    .find((id): id is string => Boolean(id && dependentMap.has(id))) ?? m.player1Id;
  const side1Names = joinNames(m.player1, m.player1Partner);
  const side2Names = joinNames(m.player2, m.player2Partner);
  const createdByName = m.createdByUser?.name ?? 'Academia';
  const annotateTargetId = m.sourceMatchId ?? m.id;
  const mine = byRoot.get(annotateTargetId);
  return {
    id: m.id, dependentPlayerId: matchedId,
    dependentName: isSide1 ? side1Names : side2Names, opponentName: isSide1 ? side2Names : side1Names,
    format: m.format, state: m.state,
    scheduledAt: toIso(m.scheduledAt), startedAt: toIso(m.startedAt), finishedAt: toIso(m.finishedAt),
    createdAt: m.createdAt.toISOString(), createdByName, createdByUserId: m.createdByUserId ?? null,
    annotatorName: m.assignedCoach?.name ?? createdByName, trainingCenterName: m.ct?.name ?? null,
    visibility: m.visibility, eventScope: m.eventScope,
    isTemplate: Boolean(m.isTemplate), sourceMatchId: m.sourceMatchId ?? null,
    annotateTargetId, myAnnotationId: mine?.id ?? null, myAnnotationState: mine?.state ?? null,
    isDesignatedToMe: isUserDesignatedOnMatch(m, guardianUserId),
  };
}
