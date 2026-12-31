import { prisma } from '@/lib/prisma';
import { guardianLinkActive } from '@/core/access';
import { findFamilyHolderUserId } from './athlete-guardian-billing-quota.logic';

export async function hasFamilyAdultBeneficiaries(userId: string): Promise<boolean> {
  if (typeof prisma.player?.findFirst !== 'function') return false;
  const adult = await prisma.player.findFirst({
    where: { createdByUserId: userId, guardianGate: 'FAMILY_ADULT' as any, mergedIntoId: null },
    select: { id: true },
  });
  return Boolean(adult);
}

export async function resolveFamilyPlayerIdsForUser(params: {
  userId: string;
  athletePlayerId?: string | null;
  activeArea?: string | null;
  contextId?: string | null;
  now?: Date;
}): Promise<string[]> {
  const { userId, athletePlayerId, activeArea, contextId, now = new Date() } = params;
  const isGuardianArea = activeArea === 'RESPONSAVEL' || contextId === 'RESPONSAVEL';
  let holderUserId: string | null = null;

  if (isGuardianArea) {
    holderUserId = userId;
  } else if (activeArea === 'ATLETA' && athletePlayerId) {
    holderUserId = await findFamilyHolderUserId(athletePlayerId);
  }
  if (!holderUserId) return [];

  const [minorLinks, adultPlayers, holderPlayer] = await Promise.all([
    typeof prisma.guardianLink?.findMany === 'function'
      ? prisma.guardianLink.findMany({
          where: { guardianUserId: holderUserId, status: 'ACTIVE', revokedAt: null },
          select: { confirmedAt: true, revokedAt: true, player: { select: { id: true, birthDate: true } } },
        })
      : Promise.resolve([]),
    typeof prisma.player?.findMany === 'function'
      ? prisma.player.findMany({
          where: { createdByUserId: holderUserId, guardianGate: 'FAMILY_ADULT' as any, mergedIntoId: null },
          select: { id: true },
        })
      : Promise.resolve([]),
    typeof prisma.player?.findFirst === 'function'
      ? prisma.player.findFirst({
          where: { userId: holderUserId, mergedIntoId: null },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const minorIds = minorLinks
    .filter((l) => l.player && guardianLinkActive(l, l.player.birthDate, now))
    .map((l) => l.player.id);
  const adultIds = adultPlayers.map((p) => p.id);
  const ids = [...minorIds, ...adultIds, ...(holderPlayer ? [holderPlayer.id] : [])];
  return Array.from(new Set(ids));
}
