import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequestScoped } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { buildMeAccess } from './me-access.logic';
import { buildAvailableContexts } from '../login/login-contexts.logic';
import { listAreas } from '@/core/access/areas';
import { ME_USER_SELECT } from './me-select.logic';
import { filterFollowedPlayers } from '@/services/access-actor.logic';
import { resolveUserBillingState } from './me-billing.logic';
import { resolveActiveCtForMe } from './me-active-ct.logic';
import { reconcileAthleteEmancipationOnAccess } from '@/core/access/athlete-emancipation.logic';

function mapMembershipForAreas(m: { kind: string; preset: string | null; ctId: string | null; status: string; ct?: { name?: string | null; status?: string | null } | null }) {
  return {
    kind: m.kind, preset: m.preset, ctId: m.ctId,
    ctName: m.ct?.name ?? null, status: m.status, ctStatus: m.ct?.status ?? null,
  };
}

function reconcileEmancipation(dbUser: { id: string; athleteProfile?: { id: string; birthDate: Date | null } | null }) {
  if (!dbUser.athleteProfile?.birthDate) return Promise.resolve(null);
  return reconcileAthleteEmancipationOnAccess({
    userId: dbUser.id,
    playerId: dbUser.athleteProfile.id,
    birthDate: dbUser.athleteProfile.birthDate,
  });
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: ME_USER_SELECT });

    if (!dbUser) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado' }, { status: 404 });
    }

    const dbMemberships = dbUser.memberships ?? [];
    const memberships = dbMemberships.map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status }));
    const followedPlayerIds = filterFollowedPlayers(dbUser as any, user.contextId, user.activeArea);
    const guardianOfPlayerIds = ((dbUser as any).guardianLinks ?? []).map((l: any) => l.playerId);
    const activeCt = resolveActiveCtForMe(dbMemberships, user.contextId, user.activeArea);
    const availableContexts = buildAvailableContexts(dbUser as any);

    // Consultas independentes: executar em paralelo reduz as idas sequenciais ao banco.
    const [billing, emancipationStatus] = await Promise.all([
      resolveUserBillingState({
        userId: dbUser.id,
        role: dbUser.role,
        createdAt: dbUser.createdAt,
        userBillingExempt: Boolean((dbUser as any).billingExempt),
        activeContextId: user.contextId ?? null,
        activeArea: user.activeArea ?? (dbUser.role === 'ANNOTATOR' ? 'ANOTADOR' : null),
        memberships,
        activeCt,
      }),
      reconcileEmancipation(dbUser),
    ]);
    const ctStatus: 'ACTIVE' | 'SUSPENDED' | null = (activeCt?.status as 'ACTIVE' | 'SUSPENDED') ?? null;
    const ctClosureStatus = (activeCt as any)?.closureStatus as 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | undefined;

    const availableAreas = listAreas({
      role: dbUser.role,
      canOperate: dbUser.canOperate,
      memberships: dbMemberships.map(mapMembershipForAreas),
      athlete: dbUser.athleteProfile ? { playerId: dbUser.athleteProfile.id } : null,
      isGuardian: guardianOfPlayerIds.length > 0,
    });

    const userSummary = {
      id: dbUser.id, name: dbUser.name, email: dbUser.email,
      role: dbUser.role, cpf: dbUser.cpf, mustChangePassword: dbUser.mustChangePassword,
      onboardedAt: (dbUser as { onboardedAt?: Date | null }).onboardedAt ?? null,
    };
    return NextResponse.json(
      {
        user: userSummary,
        memberships, ctStatus, ctClosureStatus: ctClosureStatus ?? null,
        activeContextId: user.contextId ?? null, activeArea: user.activeArea ?? null,
        followedPlayerIds, guardianOfPlayerIds, isGuardian: guardianOfPlayerIds.length > 0,
        availableContexts, availableAreas, billing, emancipationStatus,
        ...buildMeAccess(dbUser, new Date(), user.contextId),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    logger.error('[AUTH ME GET]', error);
    return reportApiError(error);
  }
}
