import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { Actor } from '@/core/access';
import { isMinor } from '@/core/access/age';

export type CreatingProfile = 'ATLETA' | 'GESTOR' | 'TREINADOR';

export function isMinorPlayerInput(
  input: { birthDate?: Date | null; age?: number | null; birthYear?: number | null; isAvulso?: boolean },
  now: Date = new Date(),
): boolean {
  if (input.birthDate) return isMinor(input.birthDate, now);
  if (input.birthYear !== undefined && input.birthYear !== null) {
    return now.getUTCFullYear() - input.birthYear <= 18;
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

export function resolvePlayerClubLink(params: {
  shouldLink: boolean;
  myClub?: boolean;
  ctId?: string | null;
  cts: string[];
  isAvulsoCoach: boolean;
}): { resolvedCtId: string | null } | { response: NextResponse } {
  const { shouldLink, myClub, ctId, cts, isAvulsoCoach } = params;
  if (!shouldLink) return { resolvedCtId: null };
  if (myClub && cts.length === 0 && !isAvulsoCoach) {
    return { response: NextResponse.json({ error: 'FORBIDDEN', message: 'Ator sem Academia vinculada para modo "Meu clube"' }, { status: 403 }) };
  }
  if (ctId && !cts.includes(ctId)) {
    return { response: NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para vincular atleta a esta Academia' }, { status: 403 }) };
  }
  if (cts.length > 1 && !ctId) {
    return { response: NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Academia obrigatória quando o ator tem mais de uma Academia vinculada' }, { status: 400 }) };
  }
  return { resolvedCtId: ctId ?? cts[0] ?? null };
}
