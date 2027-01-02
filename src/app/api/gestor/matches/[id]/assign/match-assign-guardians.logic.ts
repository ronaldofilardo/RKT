import { prisma } from '@/lib/prisma';
import { guardianLinkActive } from '@/core/access';

export interface AssignableGuardianCandidate {
  userId: string;
  name: string;
  playerId: string;
  playerName: string;
  eligible: boolean;
  ineligibleReason?: 'BASIC_ACCOUNT';
}

/**
 * Resolve responsáveis ativos (GuardianLink confirmado, não revogado, menor < 18)
 * de atletas participantes que possuam vínculo `PlayerCT` ACTIVE no CT do gestor (D2.A).
 * Payload minimizado para LGPD (sem e-mail, CPF ou dados financeiros).
 */
export async function loadMatchAssignableGuardians(
  participantPlayerIds: string[],
  ctId: string,
  now: Date = new Date(),
): Promise<AssignableGuardianCandidate[]> {
  if (participantPlayerIds.length === 0) return [];
  if (typeof prisma.playerCT?.findMany !== 'function') return [];
  if (typeof prisma.guardianLink?.findMany !== 'function') return [];

  const clubPlayerLinks = await prisma.playerCT.findMany({
    where: { ctId, status: 'ACTIVE', playerId: { in: participantPlayerIds } },
    select: { playerId: true },
  });
  const clubPlayerIds = clubPlayerLinks.map((link) => link.playerId);
  if (clubPlayerIds.length === 0) return [];

  const links = await prisma.guardianLink.findMany({
    where: {
      playerId: { in: clubPlayerIds },
      status: 'ACTIVE',
      revokedAt: null,
      confirmedAt: { not: null },
    },
    select: {
      playerId: true,
      confirmedAt: true,
      revokedAt: true,
      player: { select: { id: true, name: true, birthDate: true } },
      guardian: { select: { id: true, name: true, isActive: true, canOperate: true } },
    },
  });

  const byGuardian = new Map<string, AssignableGuardianCandidate>();
  for (const link of links) {
    if (!link.guardian?.isActive) continue;
    const isActiveMinor = guardianLinkActive(
      { confirmedAt: link.confirmedAt, revokedAt: link.revokedAt },
      link.player?.birthDate ?? null,
      now,
    );
    if (!isActiveMinor) continue;

    const existing = byGuardian.get(link.guardian.id);
    if (existing) {
      if (link.player?.name && !existing.playerName.includes(link.player.name)) {
        existing.playerName = `${existing.playerName}, ${link.player.name}`;
      }
      continue;
    }

    const eligible = Boolean(link.guardian.canOperate);
    byGuardian.set(link.guardian.id, {
      userId: link.guardian.id,
      name: link.guardian.name || 'Responsável',
      playerId: link.playerId,
      playerName: link.player?.name || 'Atleta',
      eligible,
      ...(eligible ? {} : { ineligibleReason: 'BASIC_ACCOUNT' as const }),
    });
  }

  return Array.from(byGuardian.values());
}
