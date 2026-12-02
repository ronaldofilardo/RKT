import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { getGestorCtId, denyGestor } from '../_logic';

export const dynamic = 'force-dynamic';

/** Retorna situação financeira, assinatura ativa e últimas 12 faturas do clube. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const ct = await prisma.trainingCenter.findUnique({
        where: { id: ctId },
        select: {
          createdAt: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          subscriptions: {
            where: { status: { not: 'CANCELED' } },
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: {
              planTier: true,
              cycle: true,
              status: true,
              pastDueSince: true,
              currentPeriodEnd: true,
              invoices: {
                orderBy: { dueDate: 'desc' },
                take: 12,
                select: {
                  id: true,
                  dueDate: true,
                  value: true,
                  status: true,
                  invoiceUrl: true,
                  bankSlipUrl: true,
                  pixCopiaECola: true,
                  paidAt: true,
                },
              },
            },
          },
        },
      });

      if (!ct) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

      const sub = ct.subscriptions[0] ?? null;

      const rawState = calculateBillingState({
        activeArea: 'GESTOR',
        activeContextId: `ct_${ctId}`,
        isBillingExempt: isCtBillingExemptActive(ct),
        hasActivePaidPlan: sub?.status === 'ACTIVE',
        matchesCount: 0,
        accountCreatedAt: ct.createdAt,
      });

      const billingState = sub?.status === 'PAST_DUE'
        ? {
            ...rawState,
            status: 'PAST_DUE' as const,
            message: 'Assinatura com pagamento em atraso. Regularize para evitar suspensão.',
          }
        : rawState;

      return NextResponse.json({
        billingState,
        subscription: sub
          ? {
              planTier: sub.planTier,
              cycle: sub.cycle,
              currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
              pastDueSince: sub.pastDueSince?.toISOString() ?? null,
            }
          : null,
        invoices: (sub?.invoices ?? []).map((inv) => ({
          id: inv.id,
          dueDate: inv.dueDate.toISOString(),
          value: inv.value.toString(),
          status: inv.status,
          invoiceUrl: inv.invoiceUrl,
          bankSlipUrl: inv.bankSlipUrl,
          pixCopiaECola: inv.pixCopiaECola,
          paidAt: inv.paidAt?.toISOString() ?? null,
        })),
      });
    } catch (error) {
      logger.error('[GESTOR BILLING GET]', error);
      return reportApiError(error);
    }
  });
}
