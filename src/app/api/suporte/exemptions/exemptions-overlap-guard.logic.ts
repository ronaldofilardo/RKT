import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import { findFamilyHolderUserId } from '@/services/athlete-guardian-billing-quota.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';

const isCtOperational = (ct: { status: string; closureStatus: string } | null | undefined) =>
  Boolean(ct && ct.status !== 'SUSPENDED' && ct.closureStatus !== 'APPROVED');

async function hasActiveCtCoverage(
  playerCts: Array<{ ctId: string; ct: { status: string; closureStatus: string; billingExempt: boolean; subscriptions: Array<{ id: string }> } }>,
): Promise<boolean> {
  for (const pc of playerCts) {
    if (!isCtOperational(pc.ct)) continue;
    if (pc.ct.subscriptions.length > 0) return true;
    const ex = await loadTargetExemptionState({ ctId: pc.ctId });
    if (ex.accessEvaluation?.active) return true;
    if (!ex.accessEvaluation && !ex.trialBlockedByExemption && pc.ct.billingExempt) return true;
  }
  return false;
}

async function hasActiveCoachCoverage(links: Array<{ coachUserId: string }>): Promise<boolean> {
  for (const link of links) {
    const [sub, ex] = await Promise.all([
      prisma.subscription?.findFirst?.({ where: { userId: link.coachUserId, ctId: null, status: 'ACTIVE' }, select: { id: true } }),
      loadTargetExemptionState({ userId: link.coachUserId }),
    ]);
    if (sub || ex.accessEvaluation?.active) return true;
  }
  return false;
}

async function hasActiveFamilyCoverage(playerId: string, userId: string): Promise<boolean> {
  const holderUserId = await findFamilyHolderUserId(playerId);
  if (!holderUserId || holderUserId === userId) return false;
  const [sub, ex] = await Promise.all([
    prisma.subscription?.findFirst?.({ where: { userId: holderUserId, ctId: null, playerId: null, status: 'ACTIVE', planTier: 'FAMILY' }, select: { id: true } }),
    loadTargetExemptionState({ userId: holderUserId }),
  ]);
  return Boolean(sub || (ex.accessEvaluation?.active && ex.accessEvaluation.grantedPlanTier === 'FAMILY'));
}

export async function assertNotCoveredByInheritedAccess(userId: string): Promise<void> {
  if (typeof prisma.player?.findUnique !== 'function') return;
  const player = await prisma.player.findUnique({
    where: { userId },
    select: {
      id: true,
      playerCts: {
        where: { status: 'ACTIVE' }, take: 3,
        select: { ctId: true, ct: { select: { status: true, closureStatus: true, billingExempt: true, subscriptions: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 } } } },
      },
      coachAthleteLinks: { where: { status: 'ACTIVE' }, select: { coachUserId: true }, take: 3 },
    },
  });
  if (!player?.id) return;
  if (await hasActiveCtCoverage(player.playerCts ?? [])) {
    throw new ApiError('CONFLICT', { userId }, 409, 'Este atleta já está coberto por uma Academia ativa/isenta. Gerencie a política na Academia.');
  }
  if (await hasActiveCoachCoverage(player.coachAthleteLinks ?? [])) {
    throw new ApiError('CONFLICT', { userId }, 409, 'Este atleta já está coberto por um Treinador Particular ativo/isento. Gerencie a política no Treinador.');
  }
  if (await hasActiveFamilyCoverage(player.id, userId)) {
    throw new ApiError('CONFLICT', { userId }, 409, 'Este atleta já está coberto pelo plano/isenção Família do responsável. Gerencie a política no titular.');
  }
}
