import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { getAutoCategoryForAge } from '@/lib/ranking/rankingConstants';
import { hashCpf } from '@/core/athlete/cpf';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import { generateUniqueAthleteCode } from '@/core/athlete/athlete-code';
import { normalizeNickname } from '@/core/athlete/nickname';
import { isMinor } from '@/core/access/age';
import { createPlayerRow, PLAYER_CREATE_SELECT, type CreatePlayerData } from './player-create-row.logic';
import { handlePlayerPostCreate } from './player-create-links.logic';
import { tryResolveExistingPlayer } from './player-create-existing.logic';

export type { CreatePlayerData };

export async function createPlayer(data: CreatePlayerData) {
  const pepper = getCpfHashPepper();
  const cpfHash = data.cpf ? hashCpf(data.cpf, pepper) : null;
  const cpfLast2 = data.cpf ? data.cpf.replace(/\D/g, '').slice(-2) : null;

  const currentYear = new Date().getFullYear();
  // Idade esportiva: apenas o ANO de nascimento (UTC para não deslocar em
  // viradas de ano no fuso local). A maioridade civil é decidida por `isMinor`.
  const age = data.age ?? (data.birthDate ? currentYear - data.birthDate.getUTCFullYear() : data.birthYear ? currentYear - data.birthYear : undefined);

  let rankingsPayload: Record<string, unknown> = data.rankings ? { ...data.rankings } : {};
  if (age !== undefined && age >= 11 && !rankingsPayload.ESTADUAL) {
    const autoCats = getAutoCategoryForAge('ESTADUAL', age);
    if (autoCats.length > 0) rankingsPayload.ESTADUAL = { category: autoCats[0] };
  }

  const nickname = !data.isAvulso && data.nickname ? normalizeNickname(data.nickname) : null;
  if (nickname) {
    const resolved = await tryResolveExistingPlayer({ nickname, data: { ...data, rankingsPayload, cpfHash, cpfLast2 } });
    if (resolved) return resolved;
  }

  const athleteCode = await generateUniqueAthleteCode(async (code) => {
    const existing = await prisma.player.findFirst({ where: { athleteCode: code }, select: { id: true } });
    return Boolean(existing);
  });

  const under18 = isMinor(data.birthDate, new Date()) || (age !== undefined && age < 18);
  const guardianGate = under18 ? 'AGUARDANDO_RESPONSAVEL' : 'LIBERADO_MAIOR';
  const isProv = Boolean(data.isAvulso) || !data.createdByUserId || !cpfHash || guardianGate === 'AGUARDANDO_RESPONSAVEL';
  const identityStatus = isProv ? 'PROVISIONAL' : 'CONFIRMED';

  const player = await createPlayerRow({
    data: {
      name: data.name,
      email: data.email || null,
      club: data.club || null,
      city: data.city || null,
      state: data.state || null,
      gender: data.gender,
      age,
      birthDate: data.birthDate,
      dominance: data.dominance,
      backhand: data.backhand,
      ranking: data.ranking,
      rankings: rankingsPayload as unknown as Prisma.InputJsonValue,
      createdByUserId: data.createdByUserId,
      cpf: data.cpf ? data.cpf.replace(/\D/g, '') : null,
      cpfHash,
      cpfLast2,
      identityStatus,
      athleteCode,
      nickname,
      guardianGate,
    },
    select: PLAYER_CREATE_SELECT,
  });

  await handlePlayerPostCreate({
    player: { ...player, cpf: data.cpf },
    myClub: data.myClub,
    isAvulso: data.isAvulso,
    ctId: data.ctId,
    createdByUserId: data.createdByUserId,
    actorProfile: data.actorProfile,
    guardianName: data.guardianName,
    guardianCpf: data.guardianCpf,
    guardianPhone: data.guardianPhone,
    guardianContact: data.guardianContact,
  });

  return player;
}
