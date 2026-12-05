import { NextRequest, NextResponse } from 'next/server';
import { LoginPayloadSchema } from '@/schemas/contracts';
import { validatedRequest, reportApiError } from '@/lib/api.logic';
import * as authModule from './authenticate';
import { logger } from '@/lib/logger';
import { getActor } from '@/services/accessService';
import { generateLoginToken } from './login-token-logic';
import { computeLoginProfile } from './login-profile-logic';
import { resolveAvailableContexts, resolveClosedContexts } from './login-contexts.logic';
import { evaluateClosedLoginGuard } from './login-closed-guard.logic';
import { checkLoginRateLimit, recordLoginAttempt } from './login-ratelimit.logic';
import { applyLoginCookies, resolveLoginArea } from './login-response.logic';
import type { ActorMembership } from '@/core/access';
import { computeAvailableAreas } from './login-available-areas.logic';
import { recordUserLoginAudit } from './login-audit.logic';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const payload = await validatedRequest(request, LoginPayloadSchema);
    const identifier = (payload.identifier || payload.email || '').trim(), ip = request.headers.get('x-forwarded-for') || 'unknown';
    await checkLoginRateLimit(ip);

    const authRes = typeof (authModule as any).authenticateUserDetailed === 'function'
      ? await (authModule as any).authenticateUserDetailed(identifier, payload.password)
      : await authModule.authenticateUser(identifier, payload.password);

    const isFailure = !authRes || ('success' in authRes && !authRes.success);
    const user = authRes && 'user' in authRes ? authRes.user : (!isFailure ? authRes : null);

    await recordLoginAttempt(ip, identifier, !!user);

    if (!user) {
      const reason = authRes && 'reason' in authRes ? authRes.reason : 'UNAUTHORIZED';
      const message = authRes && 'message' in authRes ? authRes.message : 'E-mail, CPF ou senha inválidos';
      logger.warn('[LOGIN POST] credenciais inválidas:', reason);

      // AuditLog: tentativa de login falha
      try {
        await prisma.auditLog.create({
          data: {
            actorUserId: null,
            action: 'LOGIN_FAILED',
            resourceType: 'User',
            resourceId: identifier,
            meta: { reason, identifier, ip },
          },
        });
      } catch {
        // Falha silenciosa de auditoria
      }

      return NextResponse.json({ error: 'UNAUTHORIZED', code: reason, message }, { status: 401 });
    }

    const [availableContexts, closedContexts] = await Promise.all([
      resolveAvailableContexts(user.id),
      resolveClosedContexts(user.id),
    ]);
    let chosenContextId: string | null = payload.contextId ?? null;
    const closedGuard = evaluateClosedLoginGuard({ availableContexts, closedContexts, chosenContextId });

    if (closedGuard.action === 'BLOCK_CLUB_CLOSED') {
      return NextResponse.json(
        { error: 'CLUB_CLOSED', code: 'CLUB_CLOSED', message: closedGuard.message, closedContexts },
        { status: 403 },
      );
    }

    if ((availableContexts.length > 1 || closedGuard.action === 'REQUIRE_CONTEXT') && !chosenContextId) {
      return NextResponse.json({
        requireContext: true,
        availableContexts,
        closedContexts,
        user: { id: user.id, name: user.name, email: user.email },
      });
    }

    if (!chosenContextId) {
      const ctContexts = availableContexts.filter((c) => c.type === 'CT');
      chosenContextId = availableContexts.length === 1 ? availableContexts[0].id : (ctContexts.length === 1 ? ctContexts[0].id : null);
    }
    if (chosenContextId && !availableContexts.some((c) => c.id === chosenContextId)) chosenContextId = null;

    const actor = await getActor(user.id, chosenContextId).catch(() => null);
    const isGuardian = Boolean(actor?.guardianOfPlayerIds?.length);
    const isAthlete = Boolean(actor?.athletePlayerId);
    const { effectiveRole, effectiveProfile, platformPreset, membershipKind } =
      computeLoginProfile(actor?.memberships as readonly ActorMembership[] | null | undefined, user.role, { isGuardian, isAthlete });

    const chosenContext = availableContexts.find((c) => c.id === chosenContextId);
    const areaForContext = resolveLoginArea(chosenContext, { isGuardian, isAthlete, userRole: user.role });
    const availableAreas = computeAvailableAreas(user.role, actor);

    const accessToken = await generateLoginToken(
      user.id, effectiveRole, user.sessionVersion, user.mustChangePassword,
      platformPreset, membershipKind, chosenContextId, areaForContext,
      chosenContext?.type === 'CT' ? chosenContextId : undefined,
    );

    const response = NextResponse.json({
      accessToken,
      mustChangePassword: user.mustChangePassword,
      activeContextId: chosenContextId,
      availableContexts,
      availableAreas,
      closedContexts,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        role: effectiveRole,
        profile: effectiveProfile,
        mustChangePassword: user.mustChangePassword,
      },
    });

    applyLoginCookies(response, accessToken, user.mustChangePassword);
    void recordUserLoginAudit(user.id, request);
    return response;
  } catch (error) {
    logger.error('[LOGIN POST]', error);
    return reportApiError(error);
  }
}
