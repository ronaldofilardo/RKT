import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { bumpSessionVersion } from '@/services/accessService';
import { writeAuditLog } from '@/services/audit-log.service';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { calculateAnnualRescissionFee, isIpcaDisagreementExempt } from '@/domain/rescission-rules';
import { executeCloseClubCascade } from './close-club-cascade.logic';

export async function confirmClubClosure(params: {
  ctId: string;
  closureReason: string | null;
  actorUserId: string;
  now: Date;
}): Promise<NextResponse> {
  const { ctId, closureReason, actorUserId, now } = params;
  const sub = await prisma.subscription.findFirst({
    where: { ctId, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, planTier: true, cycle: true, currentPeriodEnd: true, reajusteNotifiedAt: true },
  });
  const reason = (closureReason ?? 'OTHER') as 'NOT_USING' | 'MIGRATING' | 'IPCA_DISAGREEMENT' | 'OTHER';
  if (reason === 'IPCA_DISAGREEMENT' && !isIpcaDisagreementExempt(sub?.reajusteNotifiedAt ?? null)) {
    return NextResponse.json({ error: 'IPCA_WINDOW_NOT_ACTIVE', message: 'A janela de isenção IPCA expirou.' }, { status: 400 });
  }
  const plan = sub ? BILLING_PLANS.find((item) => item.id === sub.planTier) : null;
  const monthlyEquivalent = plan ? (sub?.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
  const fee = calculateAnnualRescissionFee({
    cycle: sub?.cycle ?? null, monthlyEquivalent, currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    reason, reajusteNotifiedAt: sub?.reajusteNotifiedAt ?? null,
  });

  const cascade = await prisma.$transaction(async (tx) => {
    const claimed = await tx.trainingCenter.updateMany({
      where: { id: ctId, closureStatus: 'PENDING' },
      data: { closureStatus: 'APPROVED', closureDecidedAt: now, closureDecidedByUserId: actorUserId, status: 'SUSPENDED' },
    });
    if (claimed.count !== 1) return null;
    if (sub) await tx.subscription.update({ where: { id: sub.id }, data: { status: 'CANCELED', rescissionReason: reason } });
    const result = await executeCloseClubCascade(tx, ctId, now);
    await writeAuditLog({
      actorUserId, ctId, action: 'CLUB_CLOSURE_CONFIRMED', resourceType: 'TrainingCenter', resourceId: ctId,
      meta: { reason, feeAmount: fee.feeAmount, exempt: fee.exempt, deactivatedUsersCount: result.deactivatedUserIds.length },
    }, tx);
    return result;
  });
  if (!cascade) return NextResponse.json({ error: 'NOT_PENDING', message: 'Pedido já decidido.' }, { status: 409 });

  invalidateCtAccessCache(ctId);
  await Promise.all(cascade.affectedUserIds.map((uid) => bumpSessionVersion(uid)));
  return NextResponse.json({ ok: true, decision: 'CONFIRM', feeAmount: fee.feeAmount, exempt: fee.exempt });
}
