import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { isMinor } from '@/core/access/age';
import { UNLINK_SLA_BUSINESS_DAYS, addBusinessDays } from '@/domain/account-closure-grace-rules';
import { resolveExpiredUnlinkRequests } from '@/services/club-unlink-sla.logic';

const CreateUnlinkSchema = z.object({
  ctId: z.string().min(1),
  targetType: z.enum(['ATHLETE', 'COACH']),
  playerId: z.string().min(1).optional(),
  membershipId: z.string().min(1).optional(),
  reason: z.string().trim().max(300).optional(),
});

export async function GET(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  await resolveExpiredUnlinkRequests({ requestedByUserId: user.id });
  const items = await prisma.clubUnlinkRequest.findMany({
    where: { requestedByUserId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      ct: { select: { id: true, name: true } },
      player: { select: { id: true, name: true } },
    },
    take: 50,
  });
  return NextResponse.json({ count: items.length, items });
}

export async function POST(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const parsed = CreateUnlinkSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

  const { ctId, targetType, playerId, membershipId, reason } = parsed.data;
  if (targetType === 'ATHLETE') {
    if (!playerId) return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'playerId é obrigatório.' }, { status: 400 });
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      select: { id: true, userId: true, birthDate: true, guardianLinks: { where: { guardianUserId: user.id, status: 'ACTIVE', revokedAt: null }, select: { id: true } } },
    });
    if (!player) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
    const isSelf = player.userId === user.id;
    const isGuardian = player.guardianLinks.length > 0;
    if (!isSelf && !isGuardian) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    if (isSelf && isMinor(player.birthDate ?? null)) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Atletas menores devem solicitar desvinculação pelo responsável.' }, { status: 403 });
    }
    const link = await prisma.playerCT.findFirst({ where: { playerId, ctId, status: 'ACTIVE' }, select: { id: true } });
    if (!link) return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo ativo com a academia não encontrado.' }, { status: 404 });
  } else {
    if (!membershipId) return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'membershipId é obrigatório.' }, { status: 400 });
    const membership = await prisma.membership.findFirst({ where: { id: membershipId, userId: user.id, ctId, kind: 'TREINADOR', status: 'ACTIVE' }, select: { id: true } });
    if (!membership) return NextResponse.json({ error: 'FORBIDDEN', message: 'Vínculo de treinador não encontrado.' }, { status: 403 });
  }

  const created = await prisma.clubUnlinkRequest.create({
    data: {
      ctId, targetType, playerId: targetType === 'ATHLETE' ? playerId : null,
      membershipId: targetType === 'COACH' ? membershipId : null,
      requestedByUserId: user.id, reason: reason ?? null,
      slaExpiresAt: addBusinessDays(new Date(), UNLINK_SLA_BUSINESS_DAYS),
    },
  });
  return NextResponse.json({ ok: true, request: created }, { status: 201 });
}
