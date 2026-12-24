import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function persistAthletePatch(params: {
  actorUserId: string;
  ctId: string;
  playerId: string;
  userId: string | null;
  cpfDigits: string;
  cpfData: { cpf: string; cpfHash: string; cpfLast2: string } | Record<string, never>;
  birthYear: number | null;
  data: {
    name: string;
    gender: string;
    dominance: string;
    backhand?: string | null;
    rankings?: unknown;
    birthDate: string;
  };
  fieldsUpdated: string[];
}): Promise<void> {
  const { actorUserId, ctId, playerId, userId, cpfDigits, cpfData, birthYear, data, fieldsUpdated } = params;

  if (userId) {
    await prisma.user.update({
      where: { id: userId },
      data: { name: data.name, cpf: cpfDigits },
    });
  }

  await prisma.player.update({
    where: { id: playerId },
    data: {
      name: data.name,
      gender: data.gender,
      dominance: data.dominance,
      backhand: data.backhand ?? null,
      rankings: (data.rankings ?? undefined) as Prisma.InputJsonValue | undefined,
      birthDate: data.birthDate ? new Date(data.birthDate) : null,
      ...(birthYear ? { age: new Date().getFullYear() - birthYear } : {}),
      ...cpfData,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId,
      action: 'ATLETA_DADOS_ATUALIZADOS',
      resourceType: 'Player',
      resourceId: playerId,
      ctId,
      meta: { sanitized: true, fieldsUpdated },
    },
  });
}
