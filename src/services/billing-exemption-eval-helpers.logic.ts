import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from './ct-billing-cache.logic';
import { clearActorCache } from './access-actor-cache.logic';

export { countExemptionMatchesSince } from './billing-exemption-count.logic';

export async function markExemptionExhausted(
  exemptionId: string,
  target: { ctId?: string | null; userId?: string | null },
  now: Date,
  matchesUsedAtClose?: number,
): Promise<void> {
  const data = typeof matchesUsedAtClose === 'number'
    ? { status: 'EXHAUSTED', matchesUsedAtClose }
    : { status: 'EXHAUSTED' };
  await prisma.billingExemption.update({ where: { id: exemptionId }, data }).catch(() => null);
  if (target.ctId) {
    await prisma.trainingCenter.update({
      where: { id: target.ctId },
      data: { billingExempt: false, trialExpiredAt: now },
    }).catch(() => null);
    invalidateCtAccessCache(target.ctId);
    return;
  }
  if (!target.userId) return;
  const existingUser = typeof prisma.user?.findUnique === 'function'
    ? await prisma.user.findUnique({ where: { id: target.userId }, select: { canOperate: true } }).catch(() => null)
    : null;
  const userUpdate = existingUser?.canOperate === false
    ? { billingExempt: false }
    : { billingExempt: false, trialExpiredAt: now };
  await prisma.user.update({ where: { id: target.userId }, data: userUpdate }).catch(() => null);
  clearActorCache(target.userId);
}
