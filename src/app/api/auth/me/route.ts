import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth';
import { buildSessionUnauthorizedResponse } from '@/lib/auth-cookies.logic';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { buildMeAccess } from './me-access.logic';
import { buildAvailableContexts } from '../login/login-contexts.logic';
import { listAreas } from '@/core/access/areas';
import { ME_USER_SELECT } from './me-select.logic';
import { resolveMeFamilyFields, type MeFamilyResolution } from './me-family.logic';
import { resolveUserBillingState } from './me-billing.logic';
import { resolveActiveCtForMe } from './me-active-ct.logic';
import { reconcileAthleteEmancipationOnAccess } from '@/core/access/athlete-emancipation.logic';
import { resolvePersonalDataReadOnlyReason } from '@/core/access/club-only-personal-data.logic';
import { isOperationalExemptionBilling } from '@/core/billing/exemption-policy.types';

function mapMembershipForAreas(m: { kind: string; preset: string | null; ctId: string | null; status: string; ct?: { name?: string | null; status?: string | null } | null }) {
  return { kind: m.kind, preset: m.preset, ctId: m.ctId, ctName: m.ct?.name ?? null, status: m.status, ctStatus: m.ct?.status ?? null };
}

function reconcileEmancipation(dbUser: { id: string; athleteProfile?: { id: string; birthDate: Date | null } | null }) {
  if (!dbUser.athleteProfile?.birthDate) return Promise.resolve(null);
  return reconcileAthleteEmancipationOnAccess({ userId: dbUser.id, playerId: dbUser.athleteProfile.id, birthDate: dbUser.athleteProfile.birthDate });
}

function buildMePayload(
  dbUser: any,
  user: { contextId?: string | null; activeArea?: string | null },
  activeCt: { status?: string | null; closureStatus?: string | null } | null,
  billing: unknown,
  emancipationStatus: unknown,
  family: MeFamilyResolution,
) {
  const dbMemberships = dbUser.memberships ?? [];
  const memberships = dbMemberships.map((m: any) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status }));
  const guardianOfPlayerIds = (dbUser.guardianLinks ?? []).map((l: any) => l.playerId);
  return {
    user: {
      id: dbUser.id, name: dbUser.name, email: dbUser.email, role: dbUser.role,
      cpf: dbUser.cpf, mustChangePassword: dbUser.mustChangePassword, onboardedAt: dbUser.onboardedAt ?? null,
    },
    memberships,
    ctStatus: (activeCt?.status as 'ACTIVE' | 'SUSPENDED') ?? null,
    ctClosureStatus: activeCt?.closureStatus ?? null,
    activeContextId: user.contextId ?? null,
    activeArea: user.activeArea ?? null,
    followedPlayerIds: family.followedPlayerIds,
    guardianOfPlayerIds,
    isGuardian: family.isGuardian,
    availableContexts: buildAvailableContexts(dbUser),
    availableAreas: listAreas({
      role: dbUser.role, canOperate: dbUser.canOperate, memberships: dbMemberships.map(mapMembershipForAreas),
      athlete: dbUser.athleteProfile ? { playerId: dbUser.athleteProfile.id } : null,
      isGuardian: family.isGuardian,
    }),
    billing,
    emancipationStatus,
    personalDataReadOnlyReason: resolvePersonalDataReadOnlyReason(dbUser),
    ...buildMeAccess(
      { ...dbUser, canOperate: Boolean(dbUser.canOperate || isOperationalExemptionBilling(billing as any)) },
      new Date(),
      user.contextId,
    ),
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return buildSessionUnauthorizedResponse(request, 'UNAUTHORIZED', 'Token de acesso requerido');

    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: ME_USER_SELECT });
    if (!dbUser) return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado' }, { status: 404 });

    const dbMemberships = dbUser.memberships ?? [];
    const memberships = dbMemberships.map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status }));
    const activeCt = resolveActiveCtForMe(dbMemberships, user.contextId, user.activeArea);
    const activeArea = user.activeArea ?? (dbUser.role === 'ANNOTATOR' ? 'ANOTADOR' : null);
    const guardianOfPlayerIds = (dbUser.guardianLinks ?? []).map((l) => l.playerId);

    const [billing, emancipationStatus, family] = await Promise.all([
      resolveUserBillingState({
        userId: dbUser.id, role: dbUser.role, createdAt: dbUser.createdAt,
        userBillingExempt: Boolean((dbUser as any).billingExempt), userTrialExpiredAt: (dbUser as any).trialExpiredAt ?? null,
        canOperate: Boolean(dbUser.canOperate), playerId: dbUser.athleteProfile?.id ?? null,
        activeContextId: user.contextId ?? null, activeArea, memberships, activeCt,
      }),
      reconcileEmancipation(dbUser),
      resolveMeFamilyFields({ dbUser: dbUser as any, contextId: user.contextId, activeArea, guardianOfPlayerIds }),
    ]);

    return NextResponse.json(buildMePayload(dbUser, user, activeCt, billing, emancipationStatus, family), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    logger.error('[AUTH ME GET]', error);
    return reportApiError(error);
  }
}
