import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { Rankings } from '@/schemas/contracts';
import { ConflictError, getPrismaErrorCode } from '@/lib/errors';
import { normalizeNickname } from '@/core/athlete/nickname';
import { cleanCpf, getCpfLast2 } from '@/core/athlete/cpf';
import { hashCpf } from '@/core/athlete/cpf-hash';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import { safeRevalidateTag } from '@/lib/server-cache.logic';
import { PUBLIC_MATCH_POOL_TAG } from '@/app/api/matches/pool/pool-list.logic';

export { createPlayer } from './player-create.logic';

type UpdatePlayerInput = {
  name?: string; email?: string; club?: string; city?: string; state?: string;
  gender?: string; age?: number; birthDate?: Date;
  dominance?: string; backhand?: string; ranking?: number; rankings?: Rankings;
  nickname?: string | null; cpf?: string; cpfHash?: string; cpfLast2?: string;
};

function buildPlayerUpdateData(data: UpdatePlayerInput): Prisma.PlayerUpdateInput {
  const cpfDigits = data.cpf !== undefined ? cleanCpf(data.cpf) : '';
  const cpfHash = data.cpfHash ?? (cpfDigits ? hashCpf(cpfDigits, getCpfHashPepper()) : undefined);
  const cpfLast2 = data.cpfLast2 ?? (cpfDigits ? getCpfLast2(cpfDigits) : undefined);
  const patch: Prisma.PlayerUpdateInput = {};
  for (const key of ['name', 'email', 'club', 'city', 'state', 'gender', 'age', 'birthDate', 'dominance', 'backhand', 'ranking', 'cpf'] as const) {
    if (data[key] !== undefined) (patch as Record<string, unknown>)[key] = data[key];
  }
  if (data.rankings !== undefined) patch.rankings = data.rankings as unknown as Prisma.InputJsonValue;
  if (data.nickname !== undefined) patch.nickname = data.nickname ? normalizeNickname(data.nickname) : null;
  if (cpfHash !== undefined) patch.cpfHash = cpfHash;
  if (cpfLast2 !== undefined) patch.cpfLast2 = cpfLast2;
  return patch;
}

export async function updatePlayer(id: string, data: UpdatePlayerInput) {
  try {
    const updated = await prisma.player.update({
      where: { id },
      data: buildPlayerUpdateData(data),
      select: { id: true, name: true, gender: true, age: true, birthDate: true, dominance: true, backhand: true, ranking: true, rankings: true, club: true, city: true, state: true, nickname: true },
    });
    if (data.birthDate !== undefined || data.name !== undefined || data.nickname !== undefined) {
      safeRevalidateTag(PUBLIC_MATCH_POOL_TAG);
    }
    return updated;
  } catch (error) {
    if (getPrismaErrorCode(error) === 'P2002') {
      throw new ConflictError('Apelido já está em uso', { code: 'NICKNAME_TAKEN' });
    }
    throw error;
  }
}

export async function deletePlayer(id: string) {
  return prisma.player.delete({ where: { id } });
}
