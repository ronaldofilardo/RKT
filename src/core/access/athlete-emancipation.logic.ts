import { prisma } from '@/lib/prisma';
import { writeAuditLog } from '@/services/audit-log.service';
import {
  computeMinorRetentionExpiresAt,
  evaluateMinorLifecycle,
  type MinorLifecycleStatus,
} from '@/domain/guardian-emancipation-rules';

export interface AthleteEmancipationState {
  status: MinorLifecycleStatus;
  daysUntilMajority: number | null;
  adultOn: string | null;
  justEmancipated: boolean;
}

/** Reconcilia emancipação sob demanda quando o próprio atleta acessa após completar 18 anos. */
export async function reconcileAthleteEmancipationOnAccess(
  opts: { userId: string; playerId: string; birthDate: Date | string | null | undefined },
  now: Date = new Date(),
): Promise<AthleteEmancipationState> {
  const lifecycle = evaluateMinorLifecycle(opts.birthDate, now);
  if (lifecycle.status !== 'EMANCIPATED') {
    return { ...lifecycle, justEmancipated: false };
  }

  if (typeof prisma.guardianLink?.findMany !== 'function') {
    return { ...lifecycle, justEmancipated: false };
  }

  const activeLinks = await prisma.guardianLink.findMany({
    where: { playerId: opts.playerId, status: 'ACTIVE', revokedAt: null },
    select: { id: true },
  });
  if (activeLinks.length === 0) {
    return { ...lifecycle, justEmancipated: false };
  }

  await prisma.$transaction(async (tx) => {
    await tx.guardianLink.updateMany({
      where: { id: { in: activeLinks.map((l) => l.id) } },
      data: { status: 'EMANCIPATED', emancipatedAt: now },
    });
    await tx.player.update({
      where: { id: opts.playerId },
      data: {
        guardianGate: 'LIBERADO_MAIOR',
        retentionExpiresAt: computeMinorRetentionExpiresAt(opts.birthDate),
      },
    });
    await writeAuditLog(
      {
        actorUserId: opts.userId,
        action: 'ATHLETE_AUTO_EMANCIPATED',
        resourceType: 'Player',
        resourceId: opts.playerId,
        meta: { transitionedLinks: activeLinks.length },
      },
      tx,
    );
  });

  return { ...lifecycle, justEmancipated: true };
}
