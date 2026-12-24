import { prisma } from '@/lib/prisma';
import { getActor } from '@/services/accessService';
import { computeLoginProfile } from '../login/login-profile-logic';
import { computeAvailableAreas } from '../login/login-available-areas.logic';
import { generateLoginToken } from '../login/login-token-logic';
import { resolveAvailableContexts } from '../login/login-contexts.logic';
import { extractSessionContextId, findContextOption } from '../login/login-context-id.logic';
import { resolveLoginArea } from '../login/login-response.logic';
import { homeForArea } from '@/core/access/areas';
import type { ActorMembership } from '@/core/access';

export async function switchUserContext(userId: string, targetContextId: string) {
  const available = await resolveAvailableContexts(userId);
  const match = findContextOption(available, targetContextId);
  if (!match) {
    return { success: false, error: 'CONTEXT_NOT_ALLOWED' } as const;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, sessionVersion: true, mustChangePassword: true },
  });
  if (!user) {
    return { success: false, error: 'USER_NOT_FOUND' } as const;
  }

  const sessionContextId = extractSessionContextId(match);
  const areaForContext = resolveLoginArea(match);
  const actor = await getActor(userId, sessionContextId, new Date(), areaForContext);
  const isGuardian = Boolean(actor?.guardianOfPlayerIds?.length), isAthlete = Boolean(actor?.athletePlayerId);
  const { effectiveRole, platformPreset, membershipKind } =
    computeLoginProfile(actor?.memberships as readonly ActorMembership[] | null | undefined, user.role, {
      isGuardian,
      isAthlete,
      chosenContextId: sessionContextId,
    });

  const availableAreas = computeAvailableAreas(user.role, actor);
  const accessToken = await generateLoginToken(
    user.id,
    effectiveRole,
    user.sessionVersion,
    user.mustChangePassword,
    platformPreset,
    membershipKind,
    sessionContextId,
    areaForContext,
    match.type === 'CT' ? sessionContextId ?? undefined : undefined,
    availableAreas.map((a) => a.code),
  );

  await prisma.auditLog.create({
    data: {
      actorUserId: userId,
      action: 'CONTEXT_SWITCH',
      resourceType: 'UserSession',
      resourceId: match.id,
    },
  }).catch(() => null);

  const targetUrl = areaForContext ? homeForArea(areaForContext) : undefined;

  return { success: true, accessToken, context: match, targetUrl } as const;
}
