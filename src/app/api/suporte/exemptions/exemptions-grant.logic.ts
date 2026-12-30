import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateActor } from '@/services/accessService';
import {
  assertNoActiveSubscriptionForAccessGrant,
  notifyExemptionRecipients,
} from './exemptions-notify.logic';
import { applyDiscountToActiveSubscription } from './exemptions-asaas-sync.logic';
import { assertEligibleExemptionTarget } from './exemptions-target-guard.logic';
import { supersedeActiveLayerExemptions } from './exemptions-close-snapshot.logic';
import type { GrantExemptionInput } from '@/schemas/billing-exemption';

export async function grantBillingExemption(actorUserId: string, input: GrantExemptionInput) {
  await assertEligibleExemptionTarget(
    actorUserId,
    input.targetType,
    input.targetId,
    Boolean(input.accessGrant),
    input.accessGrant?.grantedPlanTier ?? null,
  );
  if (input.accessGrant) {
    await assertNoActiveSubscriptionForAccessGrant(input.targetType, input.targetId);
  }
  const now = new Date();
  const targetWhere = input.targetType === 'CT' ? { ctId: input.targetId } : { userId: input.targetId };

  const created = await prisma.$transaction(async (tx) => {
    const items = [];
    if (input.accessGrant) {
      await supersedeActiveLayerExemptions(tx, targetWhere, 'ACCESS_GRANT', actorUserId, now);
      const ag = input.accessGrant;
      items.push(await tx.billingExemption.create({
        data: {
          targetType: input.targetType, ...targetWhere, layer: 'ACCESS_GRANT', status: 'ACTIVE',
          timeEnabled: ag.timeEnabled, cycleDays: ag.cycleDays, autoRenew: ag.autoRenew,
          maxCycles: ag.maxCycles ?? null, matchesEnabled: ag.matchesEnabled,
          matchLimit: ag.matchLimit ?? null, combineMode: ag.combineMode ?? 'OR',
          expiresAt: ag.expiresAt ? new Date(ag.expiresAt) : null,
          grantedPlanTier: ag.grantedPlanTier ?? null,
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
      await supersedeActiveLayerExemptions(tx, targetWhere, 'FEE_DISCOUNT', actorUserId, now);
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
        meta: {
          reasonCode: input.reasonCode,
          layers: items.map((i) => i.layer),
          grantedPlanTier: input.accessGrant?.grantedPlanTier ?? null,
        },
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
