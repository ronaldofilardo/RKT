import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';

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
}

interface MatchRowPlayer {
  id: string;
  name: string;
}

function joinNames(primary: MatchRowPlayer, partner: MatchRowPlayer | null): string {
  return partner ? `${primary.name} / ${partner.name}` : primary.name;
}

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export async function getGuardianMatches(guardianUserId: string): Promise<GuardianDependentMatchItem[]> {
  return withMinorTenantTx({ userId: guardianUserId, activeArea: 'RESPONSAVEL' }, async (tx) => {
    const links = await tx.guardianLink.findMany({
      where: { guardianUserId, status: 'ACTIVE', revokedAt: null },
      select: { playerId: true, player: { select: { id: true, name: true } } },
    });
    if (links.length === 0) return [];

    const dependentMap = new Map(links.map((l) => [l.playerId, l.player.name]));
    const playerIds = Array.from(dependentMap.keys());
    const matches = await tx.match.findMany({
      where: {
        deletedAt: null,
        AND: [
          { OR: [{ player1Id: { in: playerIds } }, { player2Id: { in: playerIds } }, { player1PartnerId: { in: playerIds } }, { player2PartnerId: { in: playerIds } }] },
          { OR: [{ isTemplate: false, isPublicTemplate: false }, { isTemplate: true, annotations: { none: { deletedAt: null, state: { not: 'CANCELLED' } } } }] },
        ],
      },
      select: {
        id: true, state: true, format: true, visibility: true, eventScope: true,
        scheduledAt: true, startedAt: true, finishedAt: true, createdAt: true,
        createdByUserId: true, player1Id: true, player2Id: true, player1PartnerId: true, player2PartnerId: true,
        player1: { select: { id: true, name: true } }, player2: { select: { id: true, name: true } },
        player1Partner: { select: { id: true, name: true } }, player2Partner: { select: { id: true, name: true } },
        createdByUser: { select: { id: true, name: true } }, assignedCoach: { select: { id: true, name: true } },
        ct: { select: { id: true, name: true } },
      },
      orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
      take: 50,
    });

    return matches.map((m) => {
      const isSide1 = dependentMap.has(m.player1Id) || (m.player1PartnerId ? dependentMap.has(m.player1PartnerId) : false);
      const matchedId = [m.player1Id, m.player1PartnerId, m.player2Id, m.player2PartnerId].find(
        (id): id is string => Boolean(id && dependentMap.has(id)),
      ) ?? m.player1Id;
      const side1Names = joinNames(m.player1, m.player1Partner);
      const side2Names = joinNames(m.player2, m.player2Partner);
      const createdByName = m.createdByUser?.name ?? 'Academia';
      return {
        id: m.id,
        dependentPlayerId: matchedId,
        dependentName: isSide1 ? side1Names : side2Names,
        opponentName: isSide1 ? side2Names : side1Names,
        format: m.format,
        state: m.state,
        scheduledAt: toIso(m.scheduledAt),
        startedAt: toIso(m.startedAt),
        finishedAt: toIso(m.finishedAt),
        createdAt: m.createdAt.toISOString(),
        createdByName,
        createdByUserId: m.createdByUserId ?? null,
        annotatorName: m.assignedCoach?.name ?? createdByName,
        trainingCenterName: m.ct?.name ?? null,
        visibility: m.visibility,
        eventScope: m.eventScope,
      };
    });
  });
}
