import { prisma } from '@/lib/prisma';
import { ConflictError } from '@/lib/errors';
import { cleanCpf, getCpfLast2 } from '@/core/athlete/cpf';
import { hashCpf } from '@/core/athlete/cpf-hash';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import { isMinor } from '@/core/access/age';
import { buildAdultPoolDefaults } from '@/core/access/pool';
import { PUBLIC_SIGNUP_CONFLICT_MESSAGE } from './signup-conflict.constants';

export type ClaimResult =
  | { kind: 'claimed'; playerId: string }
  | { kind: 'blocked-minor'; playerId: string }
  | { kind: 'created'; playerId: string };

function buildPlayerIdentityFields(cpfRaw?: string | null, birthDate?: Date | null) {
  const digits = cpfRaw ? cleanCpf(cpfRaw) : '';
  return {
    ...(birthDate ? { birthDate } : {}),
    ...buildAdultPoolDefaults(birthDate),
    ...(digits ? { cpf: digits, cpfHash: hashCpf(digits, getCpfHashPepper()), cpfLast2: getCpfLast2(digits) } : {}),
  };
}

export async function handleSignupPlayerClaim({
  userId,
  name,
  email,
  cpfRaw,
  birthDate,
}: {
  userId: string;
  name: string;
  email: string | null;
  cpfRaw?: string | null;
  birthDate: Date | null;
}): Promise<ClaimResult> {
  const digits = cpfRaw ? cleanCpf(cpfRaw) : '';
  if (digits) {
    const cpfHash = hashCpf(digits, getCpfHashPepper());
    const existing = await prisma.player.findFirst({
      where: { cpfHash },
      select: { id: true, identityStatus: true, userId: true, birthDate: true, cpfLast2: true },
    });
    if (existing) {
      const sameBirthDate = Boolean(birthDate && existing.birthDate && existing.birthDate.getTime() === birthDate.getTime());
      const canAutoClaim = existing.identityStatus === 'PROVISIONAL' && existing.userId === null && sameBirthDate && !isMinor(birthDate, new Date());
      if (!canAutoClaim) {
        throw new ConflictError(PUBLIC_SIGNUP_CONFLICT_MESSAGE, { code: 'CONFLICT' });
      }
      await prisma.player.update({
        where: { id: existing.id },
        data: { userId, identityStatus: 'CONFIRMED' },
      });
      await prisma.auditLog.create({
        data: {
          actorUserId: userId,
          action: 'PLAYER_CLAIM_AUTO',
          resourceType: 'Player',
          resourceId: existing.id,
          meta: { cpfLast2: existing.cpfLast2 ?? null },
        },
      });
      return { kind: 'claimed', playerId: existing.id };
    }
  }

  const player = await prisma.player.create({
    data: {
      name, email, userId, createdByUserId: userId, identityStatus: 'CONFIRMED',
      ...buildPlayerIdentityFields(cpfRaw, birthDate),
    },
    select: { id: true },
  });
  return { kind: 'created', playerId: player.id };
}
