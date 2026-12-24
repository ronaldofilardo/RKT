import { NextRequest, NextResponse } from 'next/server';
import { LoginPayloadSchema } from '@/schemas/contracts';
import { validatedRequest, reportApiError } from '@/lib/api.logic';
import * as authModule from './authenticate';
import { logger } from '@/lib/logger';
import { getActor } from '@/services/accessService';
import { generateLoginToken } from './login-token-logic';
import { computeLoginProfile } from './login-profile-logic';
import { resolveAvailableContexts, resolveClosedContexts } from './login-contexts.logic';
import { extractSessionContextId, findContextOption } from './login-context-id.logic';
import { evaluateClosedLoginGuard } from './login-closed-guard.logic';
import { checkLoginIpBurstLimit, checkLoginRateLimit, recordLoginAttempt } from './login-ratelimit.logic';
import { applyLoginCookies, buildLoginSuccessResponse, resolveLoginArea } from './login-response.logic';
import type { ActorMembership } from '@/core/access';
import { computeAvailableAreas } from './login-available-areas.logic';
import { recordLoginFailedAudit, recordUserLoginAudit } from './login-audit.logic';
import { extractClientIp } from '@/lib/hash-ip';

export async function POST(request: NextRequest) {
  try {
    const ip = extractClientIp(request) ?? 'unknown';
    await checkLoginIpBurstLimit(ip);
    const payload = await validatedRequest(request, LoginPayloadSchema);
    const identifier = (payload.identifier || payload.email || '').trim();
    await checkLoginRateLimit(ip, identifier);

    const authRes = typeof (authModule as any).authenticateUserDetailed === 'function'
      ? await (authModule as any).authenticateUserDetailed(identifier, payload.password)
      : await authModule.authenticateUser(identifier, payload.password);

    const isFailure = !authRes || ('success' in authRes && !authRes.success);
    const user = authRes && 'user' in authRes ? authRes.user : (!isFailure ? authRes : null);
    await recordLoginAttempt(ip, identifier, !!user);

    if (!user) {
      const reason = authRes && 'reason' in authRes ? authRes.reason : 'UNAUTHORIZED';
      logger.warn('[LOGIN POST] credenciais inválidas:', reason);
      await recordLoginFailedAudit(identifier, reason, request);
      return NextResponse.json(
        { error: 'UNAUTHORIZED', code: 'INVALID_CREDENTIALS', message: 'E-mail, CPF ou senha inválidos.' },
        { status: 401 },
      );
    }

    const [availableContexts, closedContexts] = await Promise.all([
      resolveAvailableContexts(user.id),
      resolveClosedContexts(user.id),
    ]);
    let chosenContextId: string | null = payload.contextId ?? null;
    const closedGuard = evaluateClosedLoginGuard({ availableContexts, closedContexts, chosenContextId });

    if (closedGuard.action === 'BLOCK_CLUB_CLOSED') {
      return NextResponse.json({ error: 'CLUB_CLOSED', code: 'CLUB_CLOSED', message: closedGuard.message, closedContexts }, { status: 403 });
    }
    if ((availableContexts.length > 1 || closedGuard.action === 'REQUIRE_CONTEXT') && !chosenContextId) {
      return NextResponse.json({ requireContext: true, availableContexts, closedContexts, user: { id: user.id, name: user.name, email: user.email } });
    }
    if (!chosenContextId) {
      const ctContexts = availableContexts.filter((c) => c.type === 'CT');
      chosenContextId = availableContexts.length === 1 ? availableContexts[0].id : (ctContexts.length === 1 ? ctContexts[0].id : null);
    }
    const chosenContext = findContextOption(availableContexts, chosenContextId);
    if (chosenContextId && !chosenContext) chosenContextId = null;
    const sessionContextId = extractSessionContextId(chosenContext);
    const provisionalArea = resolveLoginArea(chosenContext, { userRole: user.role });

    const actor = await getActor(user.id, sessionContextId, new Date(), provisionalArea).catch(() => null);
    const isGuardian = Boolean(actor?.guardianOfPlayerIds?.length);
    const isAthlete = Boolean(actor?.athletePlayerId);
    const { effectiveRole, effectiveProfile, platformPreset, membershipKind } =
      computeLoginProfile(actor?.memberships as readonly ActorMembership[] | null | undefined, user.role, {
        isGuardian,
        isAthlete,
        chosenContextId: sessionContextId,
      });
    const areaForContext = resolveLoginArea(chosenContext, { isGuardian, isAthlete, userRole: user.role });
    const availableAreas = computeAvailableAreas(user.role, actor);
    const ctIdForToken = chosenContext?.type === 'CT' ? sessionContextId ?? undefined : undefined;
    const accessToken = await generateLoginToken(
      user.id, effectiveRole, user.sessionVersion, user.mustChangePassword,
      platformPreset, membershipKind, sessionContextId, areaForContext, ctIdForToken,
      availableAreas.map((a) => a.code),
    );

    const response = buildLoginSuccessResponse({
      activeArea: areaForContext ?? null, chosenContextId: chosenContext?.id ?? sessionContextId, availableContexts, availableAreas, closedContexts,
      effectiveRole, effectiveProfile, user,
    });
    applyLoginCookies(response, accessToken, user.mustChangePassword);
    await recordUserLoginAudit(user.id, request, { profile: effectiveProfile, ctId: ctIdForToken ?? null });
    return response;
  } catch (error) {
    logger.error('[LOGIN POST]', error);
    return reportApiError(error);
  }
}
