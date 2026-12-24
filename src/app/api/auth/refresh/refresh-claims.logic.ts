import { prisma } from '@/lib/prisma';
import { getActor } from '@/services/accessService';
import type { ActorMembership } from '@/core/access';
import { computeLoginProfile } from '../login/login-profile-logic';
import { computeAvailableAreas } from '../login/login-available-areas.logic';
import { generateLoginToken } from '../login/login-token-logic';
import type { RefreshTokenPayload } from './refresh-token.logic';

function isStaleOrInactive(
  user: { isActive: boolean; sessionVersion: number } | null,
  decodedSv: number,
): boolean {
  return !user || !user.isActive || decodedSv < user.sessionVersion;
}

export async function refreshAccessTokenFromDb(decoded: RefreshTokenPayload): Promise<string | null> {
  if (decoded.sv === undefined || !Number.isInteger(decoded.sv)) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: { id: true, role: true, isActive: true, sessionVersion: true, mustChangePassword: true },
  });
  if (isStaleOrInactive(user, decoded.sv)) return null;

  const contextId = decoded.cx ?? decoded.ct ?? null;
  const actor = await getActor(user!.id, contextId, new Date(), decoded.ax ?? undefined).catch(() => null);
  const { effectiveRole, platformPreset, membershipKind } = computeLoginProfile(
    actor?.memberships as readonly ActorMembership[] | null | undefined,
    user!.role,
    {
      isGuardian: Boolean(actor?.guardianOfPlayerIds?.length),
      isAthlete: Boolean(actor?.athletePlayerId),
      chosenContextId: contextId,
    },
  );
  const availableAreas = computeAvailableAreas(user!.role, actor).map((a) => a.code);

  return generateLoginToken(
    user!.id,
    effectiveRole,
    user!.sessionVersion,
    user!.mustChangePassword,
    platformPreset ?? decoded.pp ?? null,
    membershipKind ?? decoded.mk ?? null,
    contextId,
    decoded.ax ?? null,
    decoded.ct ?? undefined,
    availableAreas.length > 0 ? availableAreas : decoded.ars,
  );
}
