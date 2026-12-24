import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { invalidateActor } from '@/services/accessService';
import {
  computeMinorRetentionExpiresAt,
  evaluateMinorLifecycle,
} from '@/domain/guardian-emancipation-rules';

async function ensureMajorityNotice(
  userId: string,
  player: { id: string; name: string },
  daysUntilMajority: number,
  adultOn: string,
): Promise<void> {
  const existing = await prisma.notification.findFirst({
    where: {
      recipientId: userId,
      type: 'GUARDIAN_MAJORITY_NOTICE_30D',
      payload: { path: ['playerId'], equals: player.id },
    },
    select: { id: true },
  });
  if (existing) return;

  await prisma.notification.create({
    data: {
      recipientId: userId,
      type: 'GUARDIAN_MAJORITY_NOTICE_30D',
      payload: {
        playerId: player.id,
        playerName: player.name,
        daysUntilMajority,
        adultOn,
        message: `${player.name} completará 18 anos em ${daysUntilMajority} dia(s). O acesso do responsável será encerrado automaticamente (B.3 cl. 7.2).`,
      },
    },
  });
}

/** Reconcilia emancipação automática aos 18 anos e dispara aviso prévio de 30 dias (B.3 cl. 7). */
export async function reconcileGuardianMajority(
  userId: string,
  now: Date = new Date(),
): Promise<{ accountClosedByMajority: boolean }> {
  const links = await withMinorTenantTx(
    { userId, activeArea: 'RESPONSAVEL' },
    (tx) =>
      tx.guardianLink.findMany({
        where: { guardianUserId: userId, status: { in: ['ACTIVE', 'EMANCIPATED'] }, revokedAt: null },
        include: { player: { select: { id: true, name: true, birthDate: true } } },
      }),
  );

  if (links.length === 0) return { accountClosedByMajority: false };

  let activeCount = 0;
  let emancipatedCount = 0;

  for (const link of links) {
    if (link.status === 'EMANCIPATED') {
      emancipatedCount += 1;
      continue;
    }

    const lifecycle = evaluateMinorLifecycle(link.player.birthDate, now);
    if (lifecycle.status === 'EMANCIPATED') {
      emancipatedCount += 1;
      await withMinorTenantTx({ userId, activeArea: 'RESPONSAVEL' }, async (tx) => {
        const claimed = await tx.guardianLink.updateMany({
          where: { id: link.id, status: 'ACTIVE' },
          data: { status: 'EMANCIPATED', emancipatedAt: now },
        });
        if (claimed.count !== 1) return;
        await tx.player.update({
          where: { id: link.player.id },
          data: {
            guardianGate: 'LIBERADO_MAIOR',
            retentionExpiresAt: computeMinorRetentionExpiresAt(link.player.birthDate),
          },
        });
        await tx.auditLog.create({
          data: {
            actorUserId: userId,
            action: 'GUARDIAN_AUTO_EMANCIPATED',
            resourceType: 'GuardianLink',
            resourceId: link.id,
            meta: { playerId: link.player.id },
          },
        });
      });
      invalidateActor(userId);
      continue;
    }

    activeCount += 1;
    if (lifecycle.status === 'NOTICE_30D' && lifecycle.daysUntilMajority !== null && lifecycle.adultOn) {
      await ensureMajorityNotice(userId, link.player, lifecycle.daysUntilMajority, lifecycle.adultOn);
    }
  }

  return { accountClosedByMajority: emancipatedCount > 0 && activeCount === 0 };
}
