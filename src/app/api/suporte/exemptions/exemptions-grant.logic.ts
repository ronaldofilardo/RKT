import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateActor } from '@/services/accessService';
import {
  assertNoActiveSubscriptionForAccessGrant,
  notifyExemptionRecipients,
} from './exemptions-notify.logic';
import { applyDiscountToActiveSubscription } from './exemptions-asaas-sync.logic';
import type { GrantExemptionInput } from '@/schemas/billing-exemption';

async function assertEligibleTarget(actorUserId: string, targetType: 'CT' | 'USER', targetId: string) {
  if (targetType === 'CT') {
    const ct = await prisma.trainingCenter.findUnique({ where: { id: targetId }, select: { id: true } });
    if (!ct) throw new ApiError('NOT_FOUND', { targetId }, 404, 'Academia não encontrada.');
    return;
  }
  if (actorUserId === targetId) {
    throw new ApiError('FORBIDDEN', { targetId }, 403, 'Operador de suporte não pode conceder isenção para si mesmo.');
  }
  if (await isProtectedTarget(targetId)) {
    throw new ApiError('FORBIDDEN', { targetId }, 403, 'Contas de Suporte e Administração não podem receber isenção.');
  }
  const user = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } });
  if (!user) throw new ApiError('NOT_FOUND', { targetId }, 404, 'Usuário não encontrado.');
}

export async function grantBillingExemption(actorUserId: string, input: GrantExemptionInput) {
  await assertEligibleTarget(actorUserId, input.targetType, input.targetId);
  if (input.accessGrant) {
    await assertNoActiveSubscriptionForAccessGrant(input.targetType, input.targetId);
  }
  const now = new Date();
  const targetWhere = input.targetType === 'CT' ? { ctId: input.targetId } : { userId: input.targetId };

  const created = await prisma.$transaction(async (tx) => {
    const items = [];
    if (input.accessGrant) {
      await tx.billingExemption.updateMany({
        where: { ...targetWhere, layer: 'ACCESS_GRANT', status: 'ACTIVE' },
        data: { status: 'REVOKED', revokedAt: now, revokedByUserId: actorUserId, revokeMode: 'IMMEDIATE', revokeReason: 'Substituída por nova política' },
      });
      const ag = input.accessGrant;
      items.push(await tx.billingExemption.create({
        data: {
          targetType: input.targetType, ...targetWhere, layer: 'ACCESS_GRANT', status: 'ACTIVE',
          timeEnabled: ag.timeEnabled, cycleDays: ag.cycleDays, autoRenew: ag.autoRenew,
          maxCycles: ag.maxCycles ?? null, matchesEnabled: ag.matchesEnabled,
          matchLimit: ag.matchLimit ?? null, expiresAt: ag.expiresAt ? new Date(ag.expiresAt) : null,
          reasonCode: input.reasonCode, notes: input.notes?.trim() || null,
          grantedByUserId: actorUserId, grantedAt: now,
        },
      }));
      if (input.targetType === 'CT') {
        await tx.trainingCenter.update({ where: { id: input.targetId }, data: { billingExempt: true } });
      } else {
        await tx.user.update({ where: { id: input.targetId }, data: { billingExempt: true } });
      }
    }

    if (input.feeDiscount) {
      await tx.billingExemption.updateMany({
        where: { ...targetWhere, layer: 'FEE_DISCOUNT', status: 'ACTIVE' },
        data: { status: 'REVOKED', revokedAt: now, revokedByUserId: actorUserId, revokeMode: 'IMMEDIATE', revokeReason: 'Substituída por nova política' },
      });
      const fd = input.feeDiscount;
      items.push(await tx.billingExemption.create({
        data: {
          targetType: input.targetType, ...targetWhere, layer: 'FEE_DISCOUNT', status: 'ACTIVE',
          discountPercent: fd.discountPercent ?? null, discountFixedCents: fd.discountFixedCents ?? null,
          durationCycles: fd.durationCycles ?? null, reasonCode: input.reasonCode,
          notes: input.notes?.trim() || null, grantedByUserId: actorUserId, grantedAt: now,
        },
      }));
    }

    await tx.auditLog.create({
      data: {
        actorUserId, action: 'BILLING_EXEMPT_GRANTED',
        resourceType: input.targetType === 'CT' ? 'TrainingCenter' : 'User',
        resourceId: input.targetId, ctId: input.targetType === 'CT' ? input.targetId : null,
        meta: { reasonCode: input.reasonCode, layers: items.map((i) => i.layer) },
      },
    });
    await notifyExemptionRecipients(tx, input.targetType, input.targetId, 'BILLING_EXEMPT_GRANTED', {
      reasonCode: input.reasonCode, layers: items.map((i) => i.layer),
    });
    return items;
  });

  if (input.targetType === 'CT') invalidateCtAccessCache(input.targetId);
  else invalidateActor(input.targetId);
  const createdDiscount = created.find((item) => item.layer === 'FEE_DISCOUNT');
  if (createdDiscount) {
    await applyDiscountToActiveSubscription(input.targetType, input.targetId, createdDiscount as any);
  }
  return created;
}
