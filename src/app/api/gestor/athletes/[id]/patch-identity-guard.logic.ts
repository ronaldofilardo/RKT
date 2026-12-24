import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Impede sobrescrever CPF de conta ativa ou vinculada a outro clube,
 * e verifica unicidade antes de atualizar `User` (409 em vez de P2002).
 */
export async function assertAthleteUserCpfChangeAllowed(input: {
  userId: string;
  ctId: string;
  currentCpf: string | null | undefined;
  nextCpf: string;
  mustChangePassword: boolean;
}): Promise<NextResponse | null> {
  const prevDigits = (input.currentCpf ?? '').replace(/\D/g, '');
  if (prevDigits === input.nextCpf) return null;

  if (input.mustChangePassword === false) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Não é permitido alterar CPF de atleta com conta ativa.' },
      { status: 403 },
    );
  }

  const otherCt = await prisma.playerCT.findFirst({
    where: { player: { userId: input.userId }, status: 'ACTIVE', ctId: { not: input.ctId } },
    select: { id: true },
  });
  if (otherCt) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Não é permitido alterar CPF de atleta vinculado a outro clube.' },
      { status: 403 },
    );
  }

  const conflict = await prisma.user.findFirst({
    where: { id: { not: input.userId }, cpf: input.nextCpf },
    select: { id: true },
  });
  if (conflict) {
    return NextResponse.json(
      { error: 'CONFLICT', message: 'CPF já cadastrado para outro usuário.' },
      { status: 409 },
    );
  }
  return null;
}
