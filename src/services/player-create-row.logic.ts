import { prisma } from '@/lib/prisma';
import { ConflictError, getPrismaErrorCode } from '@/lib/errors';
import type { Rankings } from '@/schemas/contracts';

export type CreatePlayerActor = 'ATLETA' | 'GESTOR' | 'TREINADOR' | null;

export interface CreatePlayerData {
  name: string;
  email?: string | null; club?: string | null; city?: string | null; state?: string | null;
  gender?: string | null; age?: number | null; birthDate?: Date | null; birthYear?: number | null;
  dominance?: string | null; backhand?: string | null; ranking?: number | null;
  rankings?: Rankings | null; createdByUserId?: string | null; cpf?: string | null;
  myClub?: boolean | null; isAvulso?: boolean | null; ctId?: string | null; nickname?: string | null;
  actorProfile?: CreatePlayerActor;
  guardianName?: string | null; guardianCpf?: string | null;
  guardianPhone?: string | null; guardianContact?: string | null;
}

export const PLAYER_CREATE_SELECT = {
  id: true, name: true, gender: true, age: true, birthDate: true,
  dominance: true, backhand: true, ranking: true, rankings: true,
  club: true, city: true, state: true, cpfHash: true, cpfLast2: true,
  identityStatus: true, athleteCode: true, nickname: true, poolVisible: true,
  userId: true, createdByUserId: true,
} as const;

/** Cria o Player mapeando apelido duplicado (P2002 em nickname) para 409. */
export async function createPlayerRow(args: Parameters<typeof prisma.player.create>[0]) {
  try {
    return await prisma.player.create(args);
  } catch (error) {
    if (getPrismaErrorCode(error) === 'P2002') {
      throw new ConflictError('Apelido já está em uso', { code: 'NICKNAME_TAKEN' });
    }
    throw error;
  }
}
