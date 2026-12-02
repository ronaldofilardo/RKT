import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import type { AdminClubBillingState } from '@/services/adminClient.types';

export const dynamic = 'force-dynamic';

function buildBillingState(ct: {
  billingExempt: boolean;
  billingExemptRevokedAt?: Date | null;
  createdAt: Date;
  subscriptions: Array<{
    planTier: string;
    cycle: string;
    status: string;
    pastDueSince: Date | null;
    currentPeriodEnd: Date | null;
  }>;
}): AdminClubBillingState {
  const sub = ct.subscriptions[0] ?? null;

  const billing = calculateBillingState({
    activeArea: 'GESTOR',
    activeContextId: 'ct_placeholder',
    isBillingExempt: isCtBillingExemptActive(ct),
    hasActivePaidPlan: sub?.status === 'ACTIVE',
    matchesCount: 0,
    accountCreatedAt: ct.createdAt,
  });

  // Dias em atraso calculados a partir de pastDueSince
  let daysOverdue: number | null = null;
  if (sub?.pastDueSince) {
    const ms = Date.now() - new Date(sub.pastDueSince).getTime();
    daysOverdue = Math.floor(ms / (1000 * 60 * 60 * 24));
  }

  // PAST_DUE vem do banco (subscription.status), não do quota-engine
  const finalStatus: AdminClubBillingState['status'] =
    sub?.status === 'PAST_DUE' ? 'PAST_DUE' : (billing.status as AdminClubBillingState['status']);

  return {
    status: finalStatus,
    daysRemaining: billing.daysRemaining,
    daysOverdue,
    pastDueSince: sub?.pastDueSince ? sub.pastDueSince.toISOString() : null,
    planTier: sub?.planTier ?? null,
    cycle: (sub?.cycle as 'MONTHLY' | 'YEARLY' | null) ?? null,
    currentPeriodEnd: sub?.currentPeriodEnd ? sub.currentPeriodEnd.toISOString() : null,
  };
}

/** Lista todos os clubes e academias (TrainingCenter) com status e situação financeira para o painel Admin. */
export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:ct:manage', null, async () => {
    try {
      const cts = await prisma.trainingCenter.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          cnpj: true,
          legalName: true,
          email: true,
          phone: true,
          createdAt: true,
          subscriptions: {
            where: { status: { in: ['TRIAL', 'ACTIVE', 'PAST_DUE'] } },
            select: {
              planTier: true,
              cycle: true,
              status: true,
              pastDueSince: true,
              currentPeriodEnd: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      const items = cts.map(({ createdAt, subscriptions, ...rest }) => ({
        ...rest,
        billingState: buildBillingState({
          billingExempt: rest.billingExempt ?? false,
          billingExemptRevokedAt: rest.billingExemptRevokedAt ?? null,
          createdAt,
          subscriptions,
        }),
      }));

      return NextResponse.json({ items }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUBS GET]', error);
      return reportApiError(error);
    }
  });
}
