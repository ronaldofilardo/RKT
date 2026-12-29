import { NextRequest, NextResponse } from 'next/server';
import { getActor } from '@/services/accessService';
import type { ActorMembership } from '@/core/access';
import { generateLoginToken } from './login-token-logic';
import { computeLoginProfile } from './login-profile-logic';
import { resolveAvailableContexts, resolveClosedContexts } from './login-contexts.logic';
import { extractSessionContextId, findContextOption } from './login-context-id.logic';
import { evaluateClosedLoginGuard } from './login-closed-guard.logic';
import { applyLoginCookies, buildLoginSuccessResponse, resolveLoginArea } from './login-response.logic';
import { computeAvailableAreas } from './login-available-areas.logic';
import { recordUserLoginAudit } from './login-audit.logic';
import { rotateSessionForLogin } from './login-session-rotate.logic';

function pickDefaultContextId(
  availableContexts: Array<{ id: string; type: string }>,
  requested: string | null,
): string | null {
  if (requested) return requested;
  if (availableContexts.length === 1) return availableContexts[0].id;
  const ctContexts = availableContexts.filter((c) => c.type === 'CT');
  return ctContexts.length === 1 ? ctContexts[0].id : null;
}

export async function finalizeLoginSession(params: {
  request: NextRequest;
  user: any;
  requestedContextId: string | null;
}): Promise<NextResponse> {
  const { request, user, requestedContextId } = params;
  const [availableContexts, closedContexts] = await Promise.all([
    resolveAvailableContexts(user.id),
    resolveClosedContexts(user.id),
  ]);
  const closedGuard = evaluateClosedLoginGuard({
    availableContexts,
    closedContexts,
    chosenContextId: requestedContextId,
  });

  if (closedGuard.action === 'BLOCK_CLUB_CLOSED') {
    return NextResponse.json(
      { error: 'CLUB_CLOSED', code: 'CLUB_CLOSED', message: closedGuard.message, closedContexts },
      { status: 403 },
    );
  }
  if ((availableContexts.length > 1 || closedGuard.action === 'REQUIRE_CONTEXT') && !requestedContextId) {
    return NextResponse.json({
      requireContext: true,
      availableContexts,
      closedContexts,
      user: { id: user.id, name: user.name, email: user.email },
    });
  }

  const candidateId = pickDefaultContextId(availableContexts, requestedContextId);
  const chosenContext = findContextOption(availableContexts, candidateId);
  const sessionContextId = extractSessionContextId(chosenContext);
  const provisionalArea = resolveLoginArea(chosenContext, { userRole: user.role });

  const actor = await getActor(user.id, sessionContextId, new Date(), provisionalArea).catch(() => null);
  const isGuardian = Boolean(actor?.guardianOfPlayerIds?.length);
  const isAthlete = Boolean(actor?.athletePlayerId);
  const { effectiveRole, effectiveProfile, platformPreset, membershipKind } = computeLoginProfile(
    actor?.memberships as readonly ActorMembership[] | null | undefined,
    user.role,
    { isGuardian, isAthlete, chosenContextId: sessionContextId },
  );
  const areaForContext = resolveLoginArea(chosenContext, { isGuardian, isAthlete, userRole: user.role });
  const availableAreas = computeAvailableAreas(user.role, actor);
  const ctIdForToken = chosenContext?.type === 'CT' ? sessionContextId ?? undefined : undefined;
  const nextSessionVersion = await rotateSessionForLogin(user.id, request);
  const accessToken = await generateLoginToken(
    user.id, effectiveRole, nextSessionVersion, user.mustChangePassword,
    platformPreset, membershipKind, sessionContextId, areaForContext, ctIdForToken,
    availableAreas.map((a) => a.code),
  );

  const response = buildLoginSuccessResponse({
    activeArea: areaForContext ?? null,
    chosenContextId: chosenContext?.id ?? sessionContextId,
    availableContexts, availableAreas, closedContexts,
    effectiveRole, effectiveProfile, user,
  });
  applyLoginCookies(response, accessToken, user.mustChangePassword);
  await recordUserLoginAudit(user.id, request, { profile: effectiveProfile, ctId: ctIdForToken ?? null });
  return response;
}
