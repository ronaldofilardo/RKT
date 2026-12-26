import type { Prisma } from '@prisma/client';
import { isMinor } from './age';
import { hashIdentifier } from '@/lib/hash-ip';

export interface AnonymizeTargetSnapshot {
  userId: string;
  originalEmail: string;
  originalCpf: string | null;
  playerId: string | null;
  playerBirthDate: Date | null;
}

export function buildUserAnonymizeData(userId: string): Prisma.UserUpdateInput {
  return {
    name: 'Usuário Anonimizado',
    email: `anonymized_${userId}@rkt.internal`,
    cpf: null,
    club: null,
    passwordHash: `ANONYMIZED_${userId}`,
    isActive: false,
    canOperate: false,
    mustChangePassword: false,
    tempPasswordExpiresAt: null,
  };
}

export function buildPlayerAnonymizeData(
  birthDate: Date | null,
  now: Date = new Date(),
): Prisma.PlayerUpdateInput {
  const keepBirthDate = birthDate ? isMinor(birthDate, now) : false;
  return {
    name: 'Atleta Anonimizado',
    email: null,
    cpf: null,
    cpfHash: null,
    cpfLast2: null,
    nickname: null,
    club: null,
    city: null,
    state: null,
    poolVisible: false,
    ...(keepBirthDate ? {} : { birthDate: new Date(1900, 0, 1) }),
  };
}

export function buildLoginAttemptCleanupWhere(
  originalEmail: string,
  originalCpf: string | null,
): Prisma.LoginAttemptWhereInput {
  const hashes: string[] = [];
  if (originalEmail) hashes.push(hashIdentifier(originalEmail));
  const cleanedCpf = originalCpf ? originalCpf.replace(/\D/g, '') : '';
  if (cleanedCpf) hashes.push(hashIdentifier(cleanedCpf));
  if (originalCpf && originalCpf !== cleanedCpf) hashes.push(hashIdentifier(originalCpf));

  const orClauses: Prisma.LoginAttemptWhereInput[] = [];
  if (hashes.length > 0) orClauses.push({ cpfHash: { in: Array.from(new Set(hashes)) } });
  if (originalCpf) orClauses.push({ cpf: originalCpf });
  if (cleanedCpf && cleanedCpf !== originalCpf) orClauses.push({ cpf: cleanedCpf });
  return { OR: orClauses };
}
