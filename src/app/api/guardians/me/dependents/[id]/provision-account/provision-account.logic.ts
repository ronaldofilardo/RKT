import { randomBytes, randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { cleanCpf } from '@/core/athlete/cpf';
import { recordTempPasswordIssued } from '@/services/access-event.service';

export async function provisionDependentUserTx(input: {
  authUserId: string;
  playerId: string;
  playerName: string;
  playerCpf: string | null;
  requestedEmail?: string;
  ipHash: string | null;
  userAgent: string | null;
}) {
  const clean = cleanCpf(input.playerCpf ?? '');
  const email = input.requestedEmail || (clean ? `${clean}@rkt.local` : `atleta_${input.playerId.slice(0, 8)}@rkt.local`);
  const tempPassword = randomInt(10000000, 100000000).toString();
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.playerName,
        email,
        cpf: clean || `DEP_${Date.now()}_${randomBytes(4).toString('hex')}`,
        passwordHash,
        mustChangePassword: true,
        tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        role: 'ANNOTATOR',
        canOperate: true,
      },
    });

    const claimed = await tx.player.updateMany({
      where: { id: input.playerId, userId: null },
      data: { userId: user.id, email, identityStatus: 'CONFIRMED' },
    });
    if (claimed.count !== 1) {
      throw new Error('ACCOUNT_ALREADY_EXISTS');
    }

    await tx.auditLog.create({
      data: {
        actorUserId: input.authUserId,
        action: 'ACCOUNT_ACTIVATED_BY_GUARDIAN',
        resourceType: 'User',
        resourceId: user.id,
        meta: { playerId: input.playerId, dependentName: input.playerName, law: 'ECA Digital 15.211/2025' },
      },
    });
    await recordTempPasswordIssued({
      targetUserId: user.id,
      actorUserId: input.authUserId,
      profile: 'ATLETA',
      method: 'GUARDIAN_PROVISION_DEPENDENT',
      ipHash: input.ipHash,
      userAgent: input.userAgent,
    }, tx);

    return { user, tempPassword };
  });
}
