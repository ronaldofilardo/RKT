import { isMinor } from '@/core/access/age';

export interface PlayerSelfEditExisting {
  userId?: string | null;
  birthDate?: Date | null;
}

export interface PlayerSelfEditUser {
  id?: string;
  role?: string;
}

export type PlayerSelfEditDecision =
  | { allowed: true }
  | { allowed: false; status: 403; message: string };

export function assertPlayerSelfEditAllowed(
  existing: PlayerSelfEditExisting,
  user: PlayerSelfEditUser | null | undefined,
  cpf?: string,
  isClubOnly?: boolean,
): PlayerSelfEditDecision {
  const isSelfAccountEdit = Boolean(
    existing.userId && user?.id === existing.userId && user?.role !== 'ADMIN',
  );

  if (isSelfAccountEdit && isMinor(existing.birthDate ?? null, new Date())) {
    return {
      allowed: false,
      status: 403,
      message: 'Atletas menores de 18 anos não podem alterar dados cadastrais ou apelido diretamente',
    };
  }

  if (isSelfAccountEdit && isClubOnly) {
    return {
      allowed: false,
      status: 403,
      message: 'Seus dados cadastrais são gerenciados pelo clube. Solicite alterações ao gestor.',
    };
  }

  if (existing.userId && user?.role !== 'ADMIN' && cpf !== undefined && cpf !== '') {
    return {
      allowed: false,
      status: 403,
      message: 'CPF não pode ser alterado',
    };
  }

  return { allowed: true };
}
