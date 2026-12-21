import { SubscriptionStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import type { RLSUser } from '@/lib/rls-context';
import { resolveActiveCtForMe } from '@/app/api/auth/me/me-active-ct.logic';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import { resolveActiveCtId } from '@/services/ct-billing-guard';

const SUB_STATUSES: SubscriptionStatus[] = ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'];

export async function checkMatchCreationQuota(
  userId: string,
  user: RLSUser | null | undefined,
): Promise<{ allowed: boolean; message?: string }> {
  try {
    if (user?.role === 'ADMIN') return { allowed: true };
    if (!prisma.user?.findUnique) return { allowed: true };

    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        role: true,
        billingExempt: true,
        canOperate: true,
        athleteProfile: { select: { id: true } },
        memberships: {
          where: { status: 'ACTIVE' },
          select: {
            kind: true,
            ctId: true,
            status: true,
            ct: {
              select: {
                createdAt: true,
                billingExempt: true,
                billingExemptRevokedAt: true,
                subscriptions: {
                  where: { status: { in: SUB_STATUSES } },
                  orderBy: { updatedAt: 'desc' },
                  select: { id: true, status: true, pastDueSince: true },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });

    if (!dbUser) return { allowed: false, message: 'Usuário não encontrado.' };

    const activeContextId = user?.contextId ?? null;
    const activeArea = user?.activeArea ?? null;
    const memberships = (dbUser.memberships ?? []).map((m) => ({
      kind: m.kind,
      ctId: m.ctId ?? null,
      status: m.status,
    }));

    let activeCt = resolveActiveCtForMe(dbUser.memberships ?? [], activeContextId, activeArea);
    const ctId = resolveActiveCtId(activeContextId, activeArea, memberships);
    if (ctId && !activeCt && typeof prisma.trainingCenter?.findUnique === 'function') {
      activeCt = await prisma.trainingCenter.findUnique({
        where: { id: ctId },
        select: {
          createdAt: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          subscriptions: {
            where: { status: { in: SUB_STATUSES } },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, status: true, pastDueSince: true },
            take: 1,
          },
        },
      });
    }

    const billing = await resolveUserBillingState({
      userId,
      role: user?.role ?? dbUser.role ?? 'ANNOTATOR',
      createdAt: dbUser.createdAt,
      userBillingExempt: Boolean((dbUser as { billingExempt?: boolean }).billingExempt),
      canOperate: Boolean((dbUser as { canOperate?: boolean }).canOperate),
      playerId: (dbUser as { athleteProfile?: { id: string } | null }).athleteProfile?.id ?? null,
      activeContextId,
      activeArea,
      memberships,
      activeCt,
    });

    return { allowed: billing.canCreateMatch, message: billing.message };
  } catch (error) {
    logger.error('[MATCH_BILLING_QUOTA] Erro ao avaliar franquia:', error);
    return { allowed: false, message: 'Não foi possível validar a franquia da conta. Tente novamente.' };
  }
}
