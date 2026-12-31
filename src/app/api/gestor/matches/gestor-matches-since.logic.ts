export interface PlayerSinceLink {
  playerId: string;
  since: Date;
  endedAt?: Date | null;
}

export interface AthleteUserSinceLink {
  userId: string;
  since: Date;
  endedAt?: Date | null;
}

export interface StaffWindowLink {
  userId: string;
  status?: string;
  createdAt?: Date | null;
  endedAt?: Date | null;
}

function createdAtRange(since: Date, endedAt?: Date | null) {
  return endedAt ? { gte: since, lte: endedAt } : { gte: since };
}

export function buildPlayerSinceConditions(links: readonly PlayerSinceLink[]) {
  return links.flatMap(({ playerId, since, endedAt }) => {
    const createdAt = createdAtRange(since, endedAt);
    const visibility = { not: 'PRIVATE' as const };
    return [
      { player1Id: playerId, createdAt, visibility },
      { player2Id: playerId, createdAt, visibility },
      { player1PartnerId: playerId, createdAt, visibility },
      { player2PartnerId: playerId, createdAt, visibility },
    ];
  });
}

export function buildAthleteCreatorSinceConditions(links: readonly AthleteUserSinceLink[]) {
  return links.map(({ userId, since, endedAt }) => ({
    createdByUserId: userId,
    createdAt: createdAtRange(since, endedAt),
    visibility: { not: 'PRIVATE' as const },
  }));
}

export function buildStaffWindowConditions(links: readonly StaffWindowLink[]) {
  const activeIds = links
    .filter((l) => (!l.status || l.status === 'ACTIVE') && !l.endedAt)
    .map((l) => l.userId);
  const historicalConds = links
    .filter((l) => (l.status && l.status !== 'ACTIVE') || l.endedAt != null)
    .map((l) => ({
      createdByUserId: l.userId,
      createdAt: createdAtRange(l.createdAt ?? new Date(0), l.endedAt),
    }));
  return [
    ...(activeIds.length > 0 ? [{ createdByUserId: { in: Array.from(new Set(activeIds)) } }] : []),
    ...historicalConds,
  ];
}
