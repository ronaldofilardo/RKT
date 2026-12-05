import { prisma } from '@/lib/prisma';

type MatchPlayerRef = { id: string; name?: string | null; club?: string | null } | null | undefined;

interface MatchRowPlayers {
  player1?: MatchPlayerRef;
  player2?: MatchPlayerRef;
  player1Partner?: MatchPlayerRef;
  player2Partner?: MatchPlayerRef;
}

/** Busca em 1 batch o treinador particular ativo de atletas externos ao clube. */
export async function loadExternalCoachNameMap(
  rows: readonly MatchRowPlayers[],
  clubPlayerIds: Set<string>,
): Promise<Map<string, string>> {
  const externalIds = new Set<string>();
  for (const row of rows) {
    for (const p of [row.player1, row.player2, row.player1Partner, row.player2Partner]) {
      if (p?.id && !clubPlayerIds.has(p.id)) externalIds.add(p.id);
    }
  }
  if (externalIds.size === 0 || typeof prisma.coachAthleteLink?.findMany !== 'function') {
    return new Map();
  }

  const links = await prisma.coachAthleteLink.findMany({
    where: { playerId: { in: Array.from(externalIds) }, status: 'ACTIVE' },
    select: { playerId: true, coach: { select: { name: true } } },
  });

  const map = new Map<string, string>();
  for (const link of links) {
    if (!map.has(link.playerId) && link.coach?.name) {
      map.set(link.playerId, link.coach.name);
    }
  }
  return map;
}

export function enrichPlayerWithCoachLink<T extends { id: string }>(
  player: T | null | undefined,
  isClubAthlete: boolean,
  coachMap: Map<string, string>,
) {
  if (!player) return player ?? null;
  if (isClubAthlete) return { ...player, isClubAthlete: true };
  const coachName = coachMap.get(player.id);
  return coachName
    ? { ...player, isClubAthlete: false, coachAthleteLinks: [{ coach: { name: coachName } }] }
    : { ...player, isClubAthlete: false };
}
