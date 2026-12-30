import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { getAutoCategoryForAge } from '@/lib/ranking/rankingConstants';
import { hashCpf } from '@/core/athlete/cpf-hash';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import { generateUniqueAthleteCode } from '@/core/athlete/athlete-code';
import { normalizeNickname } from '@/core/athlete/nickname';
import { isMinor } from '@/core/access/age';
import { createPlayerRow, PLAYER_CREATE_SELECT, type CreatePlayerData } from './player-create-row.logic';
import { handlePlayerPostCreate } from './player-create-links.logic';
import { tryResolveExistingPlayer } from './player-create-existing.logic';

export type { CreatePlayerData };

function resolveSportsAge(data: CreatePlayerData): number | undefined {
  if (data.age !== undefined && data.age !== null) return data.age;
  const currentYear = new Date().getFullYear();
  if (data.birthDate) return currentYear - data.birthDate.getUTCFullYear();
  return data.birthYear ? currentYear - data.birthYear : undefined;
}

function buildInitialRankings(data: CreatePlayerData, age: number | undefined): Record<string, unknown> {
  const rankingsPayload: Record<string, unknown> = data.rankings ? { ...data.rankings } : {};
  if (age !== undefined && age >= 11 && !rankingsPayload.ESTADUAL) {
    const autoCats = getAutoCategoryForAge('ESTADUAL', age);
    if (autoCats.length > 0) rankingsPayload.ESTADUAL = { category: autoCats[0] };
  }
  return rankingsPayload;
}

function deriveGuardianAndIdentity(data: CreatePlayerData, age: number | undefined, cpfHash: string | null) {
  const under18 = isMinor(data.birthDate, new Date()) || (age !== undefined && age < 18);
  const guardianGate = under18 ? 'AGUARDANDO_RESPONSAVEL' : 'LIBERADO_MAIOR';
  const isProv = Boolean(data.isAvulso) || !data.createdByUserId || !cpfHash || guardianGate === 'AGUARDANDO_RESPONSAVEL';
  return { guardianGate, identityStatus: isProv ? 'PROVISIONAL' : 'CONFIRMED' } as const;
}

export async function createPlayer(data: CreatePlayerData) {
  const cpfDigits = data.cpf ? data.cpf.replace(/\D/g, '') || null : null;
  const cpfHash = cpfDigits ? hashCpf(cpfDigits, getCpfHashPepper()) : null;
  const cpfLast2 = cpfDigits ? cpfDigits.slice(-2) : null;
  const age = resolveSportsAge(data);
  const rankingsPayload = buildInitialRankings(data, age);
  const nickname = !data.isAvulso && data.nickname ? normalizeNickname(data.nickname) : null;

  if (nickname) {
    const resolved = await tryResolveExistingPlayer({ nickname, data: { ...data, rankingsPayload, cpfHash, cpfLast2 } });
    if (resolved) return resolved;
  }

  const athleteCode = await generateUniqueAthleteCode(async (code) => {
    const existing = await prisma.player.findFirst({ where: { athleteCode: code }, select: { id: true } });
    return Boolean(existing);
  });
  const { guardianGate, identityStatus } = deriveGuardianAndIdentity(data, age, cpfHash);

  const player = await createPlayerRow({
    data: {
      name: data.name, email: data.email || null, club: data.club || null, city: data.city || null, state: data.state || null,
      gender: data.gender, age, birthDate: data.birthDate, dominance: data.dominance, backhand: data.backhand, ranking: data.ranking,
      rankings: rankingsPayload as unknown as Prisma.InputJsonValue, createdByUserId: data.createdByUserId,
      cpf: cpfDigits, cpfHash, cpfLast2, identityStatus, athleteCode, nickname, guardianGate,
    },
    select: PLAYER_CREATE_SELECT,
  });

  await handlePlayerPostCreate({
    player: { ...player, cpf: data.cpf }, myClub: data.myClub, isAvulso: data.isAvulso, ctId: data.ctId,
    createdByUserId: data.createdByUserId, actorProfile: data.actorProfile,
    guardianName: data.guardianName, guardianCpf: data.guardianCpf, guardianPhone: data.guardianPhone, guardianContact: data.guardianContact,
  });
  return player;
}
