import { prisma } from '@/lib/prisma';
import { findFamilyHolderUserId } from '@/services/athlete-guardian-billing-quota.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';

export interface ExemptionDependentItem {
  playerId: string; userId: string | null; name: string; email: string | null;
  kind: 'MINOR' | 'FAMILY_ADULT'; hasActiveClub: boolean; coveredByFamily: boolean;
}

export interface ExemptionHolderItem {
  userId: string; name: string; email: string;
  isExempt: boolean; hasActiveFamilyPlan: boolean; planLabel: string;
}

export interface ExemptionFamilyLinks {
  dependents: ExemptionDependentItem[];
  holder: ExemptionHolderItem | null;
}

const FAMILY_QUOTA = 3;

const PLAYER_LINK_SELECT = {
  id: true, name: true, userId: true,
  user: { select: { email: true } },
  playerCts: { where: { status: 'ACTIVE' as const }, select: { id: true }, take: 1 },
};

async function loadDependents(userId: string): Promise<ExemptionDependentItem[]> {
  const [minors, adults] = await Promise.all([
    typeof prisma.guardianLink?.findMany === 'function'
      ? prisma.guardianLink.findMany({
          where: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null },
          select: { createdAt: true, player: { select: PLAYER_LINK_SELECT } },
        })
      : Promise.resolve([]),
    typeof prisma.player?.findMany === 'function'
      ? prisma.player.findMany({
          where: { createdByUserId: userId, guardianGate: 'FAMILY_ADULT' as any },
          select: { ...PLAYER_LINK_SELECT, createdAt: true },
        })
      : Promise.resolve([]),
  ]);

  const rows = [
    ...minors.map((l) => ({
      playerId: l.player.id, userId: l.player.userId ?? null, name: l.player.name,
      email: l.player.user?.email ?? null, kind: 'MINOR' as const,
      hasActiveClub: l.player.playerCts.length > 0, createdAt: l.createdAt.getTime(),
    })),
    ...adults.map((p) => ({
      playerId: p.id, userId: p.userId ?? null, name: p.name,
      email: p.user?.email ?? null, kind: 'FAMILY_ADULT' as const,
      hasActiveClub: p.playerCts.length > 0, createdAt: p.createdAt.getTime(),
    })),
  ].sort((a, b) => a.createdAt - b.createdAt);

  let coveredSlots = 0;
  return rows.map(({ createdAt: _c, ...item }) => {
    const coveredByFamily = !item.hasActiveClub && coveredSlots < FAMILY_QUOTA;
    if (coveredByFamily) coveredSlots += 1;
    return { ...item, coveredByFamily };
  });
}

async function loadHolder(userId: string): Promise<ExemptionHolderItem | null> {
  if (typeof prisma.player?.findUnique !== 'function') return null;
  const player = await prisma.player.findUnique({ where: { userId }, select: { id: true } });
  if (!player?.id) return null;
  const holderUserId = await findFamilyHolderUserId(player.id);
  if (!holderUserId || holderUserId === userId) return null;
  const [holder, sub, ex] = await Promise.all([
    prisma.user.findUnique({ where: { id: holderUserId }, select: { id: true, name: true, email: true } }),
    prisma.subscription?.findFirst?.({ where: { userId: holderUserId, ctId: null, playerId: null, status: 'ACTIVE', planTier: 'FAMILY' }, select: { id: true } }),
    loadTargetExemptionState({ userId: holderUserId }),
  ]);
  if (!holder) return null;
  const isExempt = Boolean(ex.accessEvaluation?.active && ex.accessEvaluation.grantedPlanTier === 'FAMILY');
  const hasActiveFamilyPlan = Boolean(sub);
  const planLabel = isExempt ? 'Família (Isento)' : hasActiveFamilyPlan ? 'Família (Ativo)' : 'Responsável Legal';
  return { userId: holder.id, name: holder.name, email: holder.email, isExempt, hasActiveFamilyPlan, planLabel };
}

export async function loadExemptionFamilyLinks(userId: string): Promise<ExemptionFamilyLinks> {
  const [dependents, holder] = await Promise.all([loadDependents(userId), loadHolder(userId)]);
  return { dependents, holder };
}
