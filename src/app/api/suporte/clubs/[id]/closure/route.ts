import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { bumpSessionVersion } from '@/services/accessService';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { calculateAnnualRescissionFee, isIpcaDisagreementExempt } from '@/domain/rescission-rules';

const DecisionSchema = z.object({ decision: z.enum(['CONFIRM', 'REJECT']) });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAccessHandler(request, 'platform:memberships:manage', null, async ({ user }) => {
    try {
      const body = await validatedRequest(request, DecisionSchema);
      const ct = await prisma.trainingCenter.findUnique({
        where: { id },
        select: { id: true, name: true, closureStatus: true, closureReason: true },
      });
      if (!ct) return NextResponse.json({ error: 'NOT_FOUND', message: 'Academia não encontrada.' }, { status: 404 });
      if (ct.closureStatus !== 'PENDING') {
        return NextResponse.json({ error: 'NOT_PENDING', message: 'Não há pedido de encerramento pendente.' }, { status: 409 });
      }

      if (body.decision === 'REJECT') {
        await prisma.trainingCenter.update({
          where: { id },
          data: { closureStatus: 'REJECTED', closureDecidedAt: new Date(), closureDecidedByUserId: user.id },
        });
        await prisma.auditLog.create({
          data: { actorUserId: user.id, ctId: id, action: 'CLUB_CLOSURE_REJECTED', resourceType: 'TrainingCenter', resourceId: id, meta: {} },
        });
        return NextResponse.json({ ok: true, decision: 'REJECT' });
      }

      const sub = await prisma.subscription.findFirst({
        where: { ctId: id, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
        orderBy: { updatedAt: 'desc' },
        select: { id: true, planTier: true, cycle: true, currentPeriodEnd: true, reajusteNotifiedAt: true },
      });
      const reason = (ct.closureReason ?? 'OTHER') as 'NOT_USING' | 'MIGRATING' | 'IPCA_DISAGREEMENT' | 'OTHER';
      if (reason === 'IPCA_DISAGREEMENT' && !isIpcaDisagreementExempt(sub?.reajusteNotifiedAt ?? null)) {
        return NextResponse.json({ error: 'IPCA_WINDOW_NOT_ACTIVE', message: 'A janela de isenção IPCA expirou.' }, { status: 400 });
      }
      const plan = sub ? BILLING_PLANS.find((item) => item.id === sub.planTier) : null;
      const monthlyEquivalent = plan ? (sub?.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
      const fee = calculateAnnualRescissionFee({
        cycle: sub?.cycle ?? null,
        monthlyEquivalent,
        currentPeriodEnd: sub?.currentPeriodEnd ?? null,
        reason,
        reajusteNotifiedAt: sub?.reajusteNotifiedAt ?? null,
      });

      if (sub) await prisma.subscription.update({ where: { id: sub.id }, data: { status: 'CANCELED', rescissionReason: reason } });
      await prisma.trainingCenter.update({
        where: { id },
        data: { closureStatus: 'APPROVED', closureDecidedAt: new Date(), closureDecidedByUserId: user.id, status: 'SUSPENDED' },
      });
      const memberships = await prisma.membership.findMany({ where: { ctId: id, status: 'ACTIVE' }, select: { userId: true } });
      const playerCts = typeof prisma.playerCT?.findMany === 'function'
        ? await prisma.playerCT.findMany({
            where: { ctId: id, status: 'ACTIVE', player: { userId: { not: null } } },
            select: { player: { select: { userId: true } } },
          })
        : [];
      const userIds = Array.from(new Set([
        ...memberships.map((membership) => membership.userId),
        ...playerCts.map((pc) => pc.player.userId).filter((uid): uid is string => Boolean(uid)),
      ]));
      await Promise.all(userIds.map((uid) => bumpSessionVersion(uid)));
      await prisma.auditLog.create({
        data: {
          actorUserId: user.id, ctId: id, action: 'CLUB_CLOSURE_CONFIRMED',
          resourceType: 'TrainingCenter', resourceId: id,
          meta: { reason, feeAmount: fee.feeAmount, exempt: fee.exempt },
        },
      });
      return NextResponse.json({ ok: true, decision: 'CONFIRM', feeAmount: fee.feeAmount, exempt: fee.exempt });
    } catch (error) {
      return reportApiError(error);
    }
  });
}
