import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import {
  hasActiveLinkedCtAccess,
  hasPersonalActiveSubscription,
  resolveActiveCtId,
} from '@/services/ct-billing-guard';
import type { BillingAccountState } from '@/types/billing';

export interface ResolveBillingOptions {
  userId: string;
  role: string;
  createdAt: Date;
  activeContextId: string | null;
  activeArea: string | null;
  memberships: Array<{ kind: string; ctId: string | null; status: string }>;
}

export async function resolveUserBillingState(
  opts: ResolveBillingOptions,
): Promise<BillingAccountState> {
  const isParticular = opts.activeContextId === 'PARTICULAR' || opts.activeArea === 'TREINADOR_AVULSO';
  const ctId = resolveActiveCtId(opts.activeContextId, opts.activeArea, opts.memberships);

  let matchesCount = 0;
  if (prisma.match?.count) {
    if (ctId) {
      matchesCount = await prisma.match.count({
        where: { ctId, deletedAt: null },
      });
    } else if (isParticular) {
      matchesCount = await prisma.match.count({
        where: { createdByUserId: opts.userId, ctId: null, deletedAt: null },
      });
    } else {
      matchesCount = await prisma.match.count({
        where: { createdByUserId: opts.userId, deletedAt: null },
      });
    }
  }

  if (ctId) {
    const ct = prisma.trainingCenter?.findUnique
      ? await prisma.trainingCenter.findUnique({
          where: { id: ctId },
          select: {
            createdAt: true,
            billingExempt: true,
            subscriptions: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 },
          },
        })
      : null;

    return calculateBillingState({
      role: opts.role,
      activeContextId: opts.activeContextId,
      activeArea: opts.activeArea,
      isLinkedToPayingEntity: false,
      isBillingExempt: Boolean(ct?.billingExempt),
      hasActivePaidPlan: Boolean(ct?.subscriptions?.length),
      matchesCount,
      accountCreatedAt: ct?.createdAt ?? opts.createdAt,
    });
  }

  const isLinkedToPayingEntity = isParticular || opts.activeArea === 'ATLETA'
    ? false
    : await hasActiveLinkedCtAccess(opts.memberships);
  const hasActivePaidPlan = await hasPersonalActiveSubscription(opts.userId);

  return calculateBillingState({
    role: opts.role,
    activeContextId: opts.activeContextId,
    activeArea: opts.activeArea,
    isLinkedToPayingEntity,
    isBillingExempt: false,
    hasActivePaidPlan,
    matchesCount,
    accountCreatedAt: opts.createdAt,
  });
}
