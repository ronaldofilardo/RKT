import { prisma } from '@/lib/prisma';
import type { Actor } from '@/core/access';
import type { RLSUser } from '@/lib/rls-context';
import { resolveCtAccessLevel } from '@/services/ct-billing-guard';
import { isNonCtContextId } from '@/services/match-ct-id.logic';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';

const READ_ONLY_STATUSES = new Set(['EXPIRED', 'PAST_DUE', 'INACTIVE']);

function resolveMemberships(
  actor: Actor | null | undefined,
  dbUser: { memberships?: Array<{ kind: string; ctId: string | null; status: string }> },
) {
  if (actor?.memberships) {
    return actor.memberships.map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status }));
  }
  return dbUser.memberships ?? [];
}

/**
 * Retorna true quando a conta/contexto está em modo consulta (EXPIRED/PAST_DUE/INACTIVE)
 * e deve consultar apenas partidas finalizadas (FINISHED).
 */
export async function isMatchReadOnlyExpired(
  user: RLSUser,
  actor?: Actor | null,
): Promise<boolean> {
  if (user.role === 'ADMIN') return false;
  if (typeof prisma.trainingCenter?.findUnique !== 'function') return false;

  if (user.contextId && !isNonCtContextId(user.contextId) && user.activeArea !== 'ATLETA') {
    const level = await resolveCtAccessLevel(user.contextId);
    return level === 'READ_ONLY';
  }

  if (typeof prisma.user?.findUnique !== 'function') return false;
  const hasActorMemberships = Boolean(actor?.memberships);
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: hasActorMemberships
      ? { createdAt: true, billingExempt: true, canOperate: true, athleteProfile: { select: { id: true } } }
      : {
          createdAt: true,
          billingExempt: true,
          canOperate: true,
          athleteProfile: { select: { id: true } },
          memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, status: true } },
        },
  });
  if (!dbUser) return false;

  const billing = await resolveUserBillingState({
    userId: user.id,
    role: user.role ?? 'ANNOTATOR',
    createdAt: dbUser.createdAt,
    userBillingExempt: Boolean(dbUser.billingExempt),
    canOperate: Boolean((dbUser as { canOperate?: boolean }).canOperate),
    playerId: (dbUser as { athleteProfile?: { id: string } | null }).athleteProfile?.id ?? null,
    activeContextId: user.contextId ?? null,
    activeArea: user.activeArea ?? null,
    memberships: resolveMemberships(actor, dbUser as { memberships?: Array<{ kind: string; ctId: string | null; status: string }> }),
  });

  return READ_ONLY_STATUSES.has(billing.status);
}
