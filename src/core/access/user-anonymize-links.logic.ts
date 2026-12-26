import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/**
 * Monta operações de encerramento de vínculos, limpeza de áudios e expurgo
 * seletivo de pré-dados de convites expirados/revogados na anonimização.
 */
export function buildUserAnonymizeLinkOps(
  userId: string,
  playerId: string | null,
  now: Date,
): Prisma.PrismaPromise<unknown>[] {
  const ops: Prisma.PrismaPromise<unknown>[] = [
    prisma.membership.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now },
    }),
  ];

  if (prisma.coachAthleteLink?.updateMany) {
    ops.push(
      prisma.coachAthleteLink.updateMany({
        where: { coachUserId: userId, status: { in: ['PENDING', 'ACTIVE'] } },
        data: { status: 'ENDED', endedAt: now },
      }),
    );
  }

  if (playerId && prisma.playerCT?.updateMany) {
    ops.push(
      prisma.playerCT.updateMany({
        where: { playerId, status: { in: ['PENDING', 'ACTIVE'] } },
        data: { status: 'ENDED', endedAt: now },
      }),
    );
  }

  if (prisma.matchComment?.updateMany) {
    ops.push(
      prisma.matchComment.updateMany({
        where: { authorId: userId, audioNote: { not: null } },
        data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
      }),
    );
  }

  if (prisma.pointLog?.updateMany) {
    ops.push(
      prisma.pointLog.updateMany({
        where: { match: { createdByUserId: userId }, audioNote: { not: null } },
        data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
      }),
    );
  }

  if (prisma.guardianInvite?.updateMany) {
    ops.push(
      prisma.guardianInvite.updateMany({
        where: {
          createdByUserId: userId,
          usedAt: null,
          OR: [{ revokedAt: { not: null } }, { expiresAt: { lte: now } }],
        },
        data: {
          preGuardianName: null,
          preGuardianCpf: null,
          preGuardianCpfHash: null,
          preGuardianPhone: null,
          preGuardianContact: null,
        },
      }),
    );
  }

  return ops;
}
