import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateRelatedBillingActors } from '@/services/billing-cache-cascade.logic';
import {
  assertNoActiveSubscriptionForAccessGrant,
  notifyExemptionRecipients,
} from './exemptions-notify.logic';
import { applyDiscountToActiveSubscription } from './exemptions-asaas-sync.logic';
import { assertEligibleExemptionTarget } from './exemptions-target-guard.logic';
import { supersedeActiveLayerExemptions } from './exemptions-close-snapshot.logic';
import { buildAccessGrantCreateData, buildFeeDiscountCreateData } from './exemptions-grant-data.logic';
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
  const isCt = input.targetType === 'CT';
  const targetWhere = isCt ? { ctId: input.targetId } : { userId: input.targetId };

  const created = await prisma.$transaction(async (tx) => {
    const items = [];
    if (input.accessGrant) {
      await supersedeActiveLayerExemptions(tx, targetWhere, 'ACCESS_GRANT', actorUserId, now);
      items.push(await tx.billingExemption.create({
        data: buildAccessGrantCreateData(actorUserId, input, targetWhere, now),
      }));
      if (isCt) {
        await tx.trainingCenter.update({ where: { id: input.targetId }, data: { billingExempt: true } });
      } else {
        await tx.user.update({ where: { id: input.targetId }, data: { billingExempt: true } });
      }
    }

    if (input.feeDiscount) {
      await supersedeActiveLayerExemptions(tx, targetWhere, 'FEE_DISCOUNT', actorUserId, now);
      items.push(await tx.billingExemption.create({
        data: buildFeeDiscountCreateData(actorUserId, input, targetWhere, now),
      }));
    }

    const layers = items.map((i) => i.layer);
    await tx.auditLog.create({
      data: {
        actorUserId, action: 'BILLING_EXEMPT_GRANTED',
        resourceType: isCt ? 'TrainingCenter' : 'User',
        resourceId: input.targetId, ctId: isCt ? input.targetId : null,
        meta: { reasonCode: input.reasonCode, layers, grantedPlanTier: input.accessGrant?.grantedPlanTier ?? null },
      },
    });
    await notifyExemptionRecipients(tx, input.targetType, input.targetId, 'BILLING_EXEMPT_GRANTED', {
      reasonCode: input.reasonCode, layers,
    });
    return items;
  });

  if (isCt) invalidateCtAccessCache(input.targetId);
  else void invalidateRelatedBillingActors(input.targetId);
  const createdDiscount = created.find((item) => item.layer === 'FEE_DISCOUNT');
  if (createdDiscount) {
    await applyDiscountToActiveSubscription(input.targetType, input.targetId, createdDiscount as any);
  }
  return created;
}
