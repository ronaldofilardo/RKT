export interface PlayerSinceLink {
  playerId: string;
  since: Date;
}

export interface AthleteUserSinceLink {
  userId: string;
  since: Date;
}

export function buildPlayerSinceConditions(links: readonly PlayerSinceLink[]) {
  return links.flatMap(({ playerId, since }) => [
    { player1Id: playerId, createdAt: { gte: since } },
    { player2Id: playerId, createdAt: { gte: since } },
    { player1PartnerId: playerId, createdAt: { gte: since } },
    { player2PartnerId: playerId, createdAt: { gte: since } },
  ]);
}

export function buildAthleteCreatorSinceConditions(links: readonly AthleteUserSinceLink[]) {
  return links.map(({ userId, since }) => ({
    createdByUserId: userId,
    createdAt: { gte: since },
  }));
}
