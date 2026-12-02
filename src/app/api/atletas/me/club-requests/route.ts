import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { flexibleIdValidator } from '@/schemas/common';

const RequestSchema = z.object({ ctId: flexibleIdValidator });

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'athlete:create', null, async ({ user }) => {
    try {
      const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
      const player = await prisma.player.findFirst({
        where: { userId: user.id },
        select: { id: true, playerCts: { select: { ctId: true, status: true, since: true } } },
      });

      const clubs = await prisma.trainingCenter.findMany({
        where: {
          status: 'ACTIVE',
          ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
        },
        select: { id: true, name: true, address: true },
        orderBy: { name: 'asc' },
        take: 50,
      });

      const linkMap = new Map((player?.playerCts ?? []).map((l) => [l.ctId, l.status]));
      const items = clubs.map((c) => {
        const addr = (c.address && typeof c.address === 'object' ? c.address : null) as Record<string, unknown> | null;
        return {
          id: c.id,
          name: c.name,
          city: typeof addr?.city === 'string' ? addr.city : null,
          state: typeof addr?.state === 'string' ? addr.state : null,
          linkStatus: linkMap.get(c.id) ?? null,
        };
      });

      return NextResponse.json({ items, hasPersonalPlayer: Boolean(player) }, { status: 200 });
    } catch (error) {
      logger.error('[ATLETA CLUB REQUESTS GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  return withAccessHandler(request, 'athlete:create', null, async ({ user }) => {
    try {
      const body = await request.json().catch(() => null);
      const parsed = RequestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Clube inválido.' }, { status: 400 });
      }
      const { ctId } = parsed.data;

      const [player, ct] = await Promise.all([
        prisma.player.findFirst({ where: { userId: user.id }, select: { id: true } }),
        prisma.trainingCenter.findFirst({ where: { id: ctId, status: 'ACTIVE' }, select: { id: true } }),
      ]);
      if (!player) return NextResponse.json({ error: 'PLAYER_NOT_FOUND', message: 'Perfil de atleta não encontrado.' }, { status: 404 });
      if (!ct) return NextResponse.json({ error: 'NOT_FOUND', message: 'Clube não encontrado ou inativo.' }, { status: 404 });

      const existing = await prisma.playerCT.findFirst({
        where: { playerId: player.id, ctId },
        select: { id: true, status: true },
      });
      if (existing?.status === 'ACTIVE') {
        return NextResponse.json({ error: 'CONFLICT', message: 'Você já está vinculado a este clube.' }, { status: 409 });
      }
      if (existing?.status === 'PENDING') {
        return NextResponse.json({ error: 'CONFLICT', message: 'Solicitação já enviada e aguardando aprovação.' }, { status: 409 });
      }

      const now = new Date();
      await prisma.playerCT.upsert({
        where: { playerId_ctId: { playerId: player.id, ctId } },
        create: { playerId: player.id, ctId, status: 'PENDING', since: now },
        update: { status: 'PENDING', since: now, endedAt: null },
      });

      return NextResponse.json({ success: true, status: 'PENDING' }, { status: 201 });
    } catch (error) {
      logger.error('[ATLETA CLUB REQUESTS POST]', error);
      return reportApiError(error);
    }
  });
}
