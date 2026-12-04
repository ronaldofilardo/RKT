import { prisma } from '@/lib/prisma';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import {
  calculateAnnualRescissionFee,
  isIpcaDisagreementExempt,
  type RescissionReason,
} from '@/domain/rescission-rules';

export async function getClubClosurePreview(ctId: string) {
  const [ct, coachesCount, athletesCount, sub] = await Promise.all([
    prisma.trainingCenter.findUnique({ where: { id: ctId }, select: { id: true, name: true } }),
    prisma.membership.count({ where: { ctId, kind: 'TREINADOR', status: 'ACTIVE' } }),
    prisma.playerCT.count({ where: { ctId, status: 'ACTIVE' } }),
    prisma.subscription.findFirst({
      where: { ctId, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, planTier: true, cycle: true, currentPeriodEnd: true, reajusteNotifiedAt: true },
    }),
  ]);
  if (!ct) return null;

  const plan = sub ? BILLING_PLANS.find((p) => p.id === sub.planTier) : null;
  const monthlyEquivalent = plan ? (sub?.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
  const ipcaExemptEligible = isIpcaDisagreementExempt(sub?.reajusteNotifiedAt ?? null);
  const feePreview = calculateAnnualRescissionFee({
    cycle: sub?.cycle ?? null,
    monthlyEquivalent,
    currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    reason: 'NOT_USING',
    reajusteNotifiedAt: sub?.reajusteNotifiedAt ?? null,
  });

  return {
    clubName: ct.name,
    coachesCount,
    athletesCount,
    cycle: sub?.cycle ?? null,
    ipcaExemptEligible,
    estimatedFee: feePreview.feeAmount,
    remainingMonths: feePreview.remainingMonths,
  };
}

export async function executeClubClosure(opts: {
  ctId: string;
  userId: string;
  reason: RescissionReason;
  clubNameConfirmation: string;
}) {
  const ct = await prisma.trainingCenter.findUnique({
    where: { id: opts.ctId },
    select: { id: true, name: true, closureStatus: true },
  });
  if (!ct) return { ok: false as const, status: 404, error: 'NOT_FOUND', message: 'Academia não encontrada.' };
  if (ct.closureStatus === 'PENDING') {
    return { ok: false as const, status: 409, error: 'ALREADY_REQUESTED', message: 'Já existe um pedido de encerramento em análise.' };
  }

  if (opts.clubNameConfirmation.trim().toLowerCase() !== ct.name.trim().toLowerCase()) {
    return { ok: false as const, status: 400, error: 'NAME_MISMATCH', message: 'O nome do clube não confere.' };
  }

  const sub = await prisma.subscription.findFirst({
    where: { ctId: opts.ctId, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, planTier: true, cycle: true, currentPeriodEnd: true, reajusteNotifiedAt: true },
  });

  if (opts.reason === 'IPCA_DISAGREEMENT' && !isIpcaDisagreementExempt(sub?.reajusteNotifiedAt ?? null)) {
    return {
      ok: false as const,
      status: 400,
      error: 'IPCA_WINDOW_NOT_ACTIVE',
      message: 'Não há reajuste IPCA comunicado dentro da janela para isenção de multa.',
    };
  }

  const plan = sub ? BILLING_PLANS.find((p) => p.id === sub.planTier) : null;
  const monthlyEquivalent = plan ? (sub?.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
  const fee = calculateAnnualRescissionFee({
    cycle: sub?.cycle ?? null,
    monthlyEquivalent,
    currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    reason: opts.reason,
    reajusteNotifiedAt: sub?.reajusteNotifiedAt ?? null,
  });

  const requester = prisma.user?.findUnique
    ? await prisma.user.findUnique({
        where: { id: opts.userId },
        select: { id: true, name: true, email: true },
      })
    : null;

  await prisma.trainingCenter.update({
    where: { id: opts.ctId },
    data: {
      closureStatus: 'PENDING',
      closureRequestedAt: new Date(),
      closureRequestedByUserId: opts.userId,
      closureRequestedByName: requester?.name ?? null,
      closureRequestedByEmail: requester?.email ?? null,
      closureReason: opts.reason,
      closureDecidedAt: null,
      closureDecidedByUserId: null,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: opts.userId,
      ctId: opts.ctId,
      action: 'CLUB_CLOSURE_REQUESTED',
      resourceType: 'TrainingCenter',
      resourceId: opts.ctId,
      meta: { reason: opts.reason, feeAmount: fee.feeAmount, exempt: fee.exempt },
    },
  });

  return { ok: true as const, feeAmount: fee.feeAmount, exempt: fee.exempt };
}
