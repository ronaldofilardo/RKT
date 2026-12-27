import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export interface UnlinkTargetInput {
  ctId: string;
  targetType: 'ATHLETE' | 'COACH';
  playerId?: string;
  membershipId?: string;
}

export async function validateUnlinkTarget(
  userId: string,
  input: UnlinkTargetInput,
): Promise<NextResponse | null> {
  const { ctId, targetType, playerId, membershipId } = input;
  if (targetType === 'COACH') {
    if (!membershipId) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'membershipId é obrigatório.' }, { status: 400 });
    }
    const membership = await prisma.membership.findFirst({
      where: { id: membershipId, userId, ctId, kind: 'TREINADOR', status: 'ACTIVE' },
      select: { id: true },
    });
    if (!membership) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Vínculo de treinador não encontrado.' }, { status: 403 });
    }
    return null;
  }

  if (!playerId) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'playerId é obrigatório.' }, { status: 400 });
  }
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    select: {
      id: true,
      userId: true,
      birthDate: true,
      guardianLinks: { where: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null }, select: { id: true } },
    },
  });
  if (!player) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  const isSelf = player.userId === userId;
  if (!isSelf && player.guardianLinks.length === 0) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }
  if (isSelf && isMinor(player.birthDate ?? null)) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Atletas menores devem solicitar desvinculação pelo responsável.' },
      { status: 403 },
    );
  }
  const link = await prisma.playerCT.findFirst({ where: { playerId, ctId, status: 'ACTIVE' }, select: { id: true } });
  if (!link) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo ativo com a academia não encontrado.' }, { status: 404 });
  }
  const existing = await prisma.clubUnlinkRequest.findFirst({
    where: { ctId, targetType: 'ATHLETE', playerId, status: 'PENDING' },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: 'ALREADY_PENDING', message: 'Já existe uma solicitação de desvinculação pendente para esta academia.' }, { status: 409 });
  }
  return null;
}
