import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { loadGuardianFamilyPlayers } from './matches-family-players.logic';
import { mapGuardianMatchRow, type GuardianDependentMatchItem } from './matches-read-map.logic';

export type { GuardianDependentMatchItem };

export async function getGuardianMatches(guardianUserId: string): Promise<GuardianDependentMatchItem[]> {
  return withMinorTenantTx({ userId: guardianUserId, activeArea: 'RESPONSAVEL' }, async (tx) => {
    const dependentMap = await loadGuardianFamilyPlayers(tx, guardianUserId);
    if (dependentMap.size === 0) return [];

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
        isTemplate: true, sourceMatchId: true,
        scheduledAt: true, startedAt: true, finishedAt: true, createdAt: true,
        createdByUserId: true, assignedCoachId: true,
        assignedCoaches: { select: { coachId: true } },
        sourceMatch: { select: { assignedCoachId: true, assignedCoaches: { select: { coachId: true } } } },
        player1Id: true, player2Id: true, player1PartnerId: true, player2PartnerId: true,
        player1: { select: { id: true, name: true } }, player2: { select: { id: true, name: true } },
        player1Partner: { select: { id: true, name: true } }, player2Partner: { select: { id: true, name: true } },
        createdByUser: { select: { id: true, name: true } }, assignedCoach: { select: { id: true, name: true } },
        ct: { select: { id: true, name: true } },
      },
      orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
      take: 50,
    });

    const rootIds = Array.from(new Set(matches.map((m) => m.sourceMatchId ?? m.id)));
    const myDerived = rootIds.length > 0 && typeof tx.match?.findMany === 'function'
      ? await tx.match.findMany({
          where: { sourceMatchId: { in: rootIds }, createdByUserId: guardianUserId, deletedAt: null, state: { not: 'CANCELLED' } },
          select: { id: true, sourceMatchId: true, state: true },
        })
      : [];
    const byRoot = new Map((myDerived ?? []).filter((d) => d.sourceMatchId).map((d) => [d.sourceMatchId as string, d]));

    return matches.map((m) => mapGuardianMatchRow(m, guardianUserId, dependentMap, byRoot));
  });
}
