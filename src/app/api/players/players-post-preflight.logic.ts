import { prisma } from '@/lib/prisma';
import type { Actor } from '@/core/access';
import { isMinor } from '@/core/access/age';

export type CreatingProfile = 'ATLETA' | 'GESTOR' | 'TREINADOR';

export function isMinorPlayerInput(
  input: { birthDate?: Date | null; age?: number | null; birthYear?: number | null; isAvulso?: boolean },
  now: Date = new Date(),
): boolean {
  if (input.birthDate) return isMinor(input.birthDate, now);
  if (input.age !== undefined && input.age !== null) return input.age < 18;
  if (input.birthYear !== undefined && input.birthYear !== null) {
    return now.getFullYear() - input.birthYear < 18;
  }
  return !input.isAvulso;
}

export function minorCreationForbiddenMessage(profile: CreatingProfile | null): string {
  if (profile === 'TREINADOR') {
    return 'Treinadores não podem cadastrar atletas menores de 18 anos. O cadastro deve ser feito pelo responsável legal ou pelo gestor do clube/CT.';
  }
  return 'Apenas gestores de clube/CT ou o próprio responsável legal podem cadastrar atletas menores de 18 anos.';
}

/** Perfil a partir do qual o ator está criando o jogador (regras de negócio do POST /players). */
export function actorCreatingProfile(actor: Actor): CreatingProfile | null {
  const isGestor = actor.memberships.some((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && !!m.ctId);
  if (isGestor) return 'GESTOR';
  const isTreinador = actor.memberships.some((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE');
  if (isTreinador) return 'TREINADOR';
  const isPlatformAdmin = actor.memberships.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'ADMIN');
  if (isPlatformAdmin) return 'GESTOR';
  if (actor.athletePlayerId) return 'ATLETA';
  return null;
}

/** Nome do CT como fallback do campo `club` quando o cadastro não informa clube. */
export async function fetchClubNameForCt(ctId: string): Promise<string | null> {
  try {
    const ct = await prisma.trainingCenter.findUnique({
      where: { id: ctId },
      select: { name: true },
    });
    return ct?.name ?? null;
  } catch {
    return null; // Fallback silencioso
  }
}
