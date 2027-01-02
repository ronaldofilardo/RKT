import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import { computeCycleWindow } from '@/core/billing/exemption-policy.logic';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateRelatedBillingActors } from '@/services/billing-cache-cascade.logic';
import { notifyExemptionRecipients } from './exemptions-notify.logic';
import { restoreSubscriptionsAfterDiscountRevoke } from './exemptions-asaas-sync.logic';
import { computeExemptionMatchesUsedSnapshot } from './exemptions-close-snapshot.logic';
import type { RevokeExemptionInput } from '@/schemas/billing-exemption';

async function recordRevokeAuditAndNotify(
  tx: any,
  existing: any,
  actorUserId: string,
  meta: Record<string, unknown>,
) {
  const targetId = existing.ctId ?? existing.userId ?? existing.id;
  await tx.auditLog.create({
    data: {
      actorUserId, action: 'BILLING_EXEMPT_REVOKED',
      resourceType: existing.targetType === 'CT' ? 'TrainingCenter' : 'User',
      resourceId: targetId, ctId: existing.ctId,
      meta: { exemptionId: existing.id, layer: existing.layer, ...meta },
    },
  });
  await notifyExemptionRecipients(
    tx, existing.targetType as 'CT' | 'USER', existing.ctId ?? existing.userId ?? '',
    'BILLING_EXEMPT_REVOKED', { exemptionId: existing.id, layer: existing.layer, ...meta },
  );
}

async function applyEndOfCycleRevoke(tx: any, existing: any, actorUserId: string, revokeReason: string | null, now: Date) {
  const { cycleNumber } = computeCycleWindow(existing.grantedAt, existing.cycleDays, now);
  const item = await tx.billingExemption.update({
    where: { id: existing.id },
    data: { autoRenew: false, maxCycles: cycleNumber, revokeMode: 'END_OF_CYCLE', revokeReason, revokedByUserId: actorUserId },
  });
  await recordRevokeAuditAndNotify(tx, existing, actorUserId, { revokeMode: 'END_OF_CYCLE', finalCycle: cycleNumber });
  return item;
}

async function applyImmediateRevoke(
  tx: any,
  existing: any,
  actorUserId: string,
  revokeReason: string | null,
  now: Date,
  matchesUsedAtClose: number | null,
) {
  const baseData = { status: 'REVOKED', autoRenew: false, revokedAt: now, revokedByUserId: actorUserId, revokeMode: 'IMMEDIATE', revokeReason };
  const item = await tx.billingExemption.update({
    where: { id: existing.id },
    data: matchesUsedAtClose === null ? baseData : { ...baseData, matchesUsedAtClose },
  });
  if (existing.layer === 'ACCESS_GRANT') {
    if (existing.ctId) {
      await tx.trainingCenter.update({ where: { id: existing.ctId }, data: { billingExempt: false, trialExpiredAt: now } });
    } else if (existing.userId) {
      const targetUser = typeof tx.user?.findUnique === 'function'
        ? await tx.user.findUnique({ where: { id: existing.userId }, select: { canOperate: true } })
        : null;
      const userData = targetUser?.canOperate === false
        ? { billingExempt: false }
        : { billingExempt: false, trialExpiredAt: now };
      await tx.user.update({ where: { id: existing.userId }, data: userData });
    }
  }
  await recordRevokeAuditAndNotify(tx, existing, actorUserId, { revokeMode: 'IMMEDIATE', reason: revokeReason });
  return item;
}

export async function revokeBillingExemption(
  actorUserId: string,
  exemptionId: string,
  input: RevokeExemptionInput,
) {
  const existing = await prisma.billingExemption.findUnique({ where: { id: exemptionId } });
  if (!existing) throw new ApiError('NOT_FOUND', { exemptionId }, 404, 'Isenção não encontrada.');
  if (existing.status !== 'ACTIVE') {
    throw new ApiError('CONFLICT', { exemptionId }, 409, 'Esta isenção já não está ativa.');
  }
  const now = new Date();
  const reason = input.revokeReason?.trim() || null;
  const canEndOfCycle = input.revokeMode === 'END_OF_CYCLE' && existing.layer === 'ACCESS_GRANT' && existing.timeEnabled && existing.autoRenew;

  const matchesUsedAtClose = canEndOfCycle ? null : await computeExemptionMatchesUsedSnapshot(existing, now);
  const updated = await prisma.$transaction((tx) => (
    canEndOfCycle
      ? applyEndOfCycleRevoke(tx, existing, actorUserId, reason, now)
      : applyImmediateRevoke(tx, existing, actorUserId, reason, now, matchesUsedAtClose)
  ));
  if (existing.ctId) invalidateCtAccessCache(existing.ctId);
  if (existing.userId) void invalidateRelatedBillingActors(existing.userId);
  if (existing.layer === 'FEE_DISCOUNT') {
    await restoreSubscriptionsAfterDiscountRevoke(existing.id);
  }
  return updated;
}
