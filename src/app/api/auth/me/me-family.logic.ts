import { filterFollowedPlayers, type ActorRow } from '@/services/access-actor.logic';
import { hasFamilyAdultBeneficiaries, resolveFamilyPlayerIdsForUser } from '@/services/family-group.logic';

export interface MeFamilyResolution {
  followedPlayerIds: string[];
  isGuardian: boolean;
}

export async function resolveMeFamilyFields(params: {
  dbUser: ActorRow & { guardianLinks?: { playerId?: string }[] };
  contextId?: string | null;
  activeArea?: string | null;
  guardianOfPlayerIds: string[];
}): Promise<MeFamilyResolution> {
  const { dbUser, contextId, activeArea, guardianOfPlayerIds } = params;
  const [familyIds, hasFamilyAdults] = await Promise.all([
    resolveFamilyPlayerIdsForUser({
      userId: dbUser.id,
      athletePlayerId: dbUser.athleteProfile?.id ?? null,
      activeArea,
      contextId,
    }),
    guardianOfPlayerIds.length > 0 ? Promise.resolve(false) : hasFamilyAdultBeneficiaries(dbUser.id),
  ]);

  const followedPlayerIds = familyIds.length > 0
    ? familyIds
    : filterFollowedPlayers(dbUser, contextId, activeArea);

  return {
    followedPlayerIds,
    isGuardian: guardianOfPlayerIds.length > 0 || hasFamilyAdults,
  };
}
