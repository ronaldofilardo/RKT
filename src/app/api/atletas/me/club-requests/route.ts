import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { flexibleIdValidator } from '@/schemas/common';
import { isMinor } from '@/core/access/age';
import { createCoachLinkRequest, hasAnyActiveLink, hasAnyPendingLink, listClubAndCoachTargets } from './club-requests.logic';

const RequestSchema = z.union([
  z.object({ kind: z.literal('CT').optional(), ctId: flexibleIdValidator }),
  z.object({ kind: z.literal('COACH'), coachUserId: flexibleIdValidator }),
]);

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'athlete:create', null, async ({ user }) => {
    try {
      const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
      const result = await listClubAndCoachTargets(user.id, q);
      const minor = isMinor(result.player?.birthDate ?? null);
      if (minor) {
        return NextResponse.json({ items: [], coaches: [], activeLink: null, hasPending: false, isMinor: true, hasPersonalPlayer: Boolean(result.player) });
      }
      return NextResponse.json({
        items: result.activeLink ? [] : result.items,
        coaches: result.activeLink ? [] : result.coaches,
        activeLink: result.activeLink,
        hasPending: result.activeLink ? false : result.hasPending,
        isMinor: false,
        hasPersonalPlayer: Boolean(result.player),
      });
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
      if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Destino de vínculo inválido.' }, { status: 400 });

      const player = await prisma.player.findFirst({ where: { userId: user.id }, select: { id: true, birthDate: true } });
      if (!player) return NextResponse.json({ error: 'PLAYER_NOT_FOUND', message: 'Perfil de atleta não encontrado.' }, { status: 404 });
      if (isMinor(player.birthDate)) {
        return NextResponse.json({ error: 'MINOR_REQUIRES_GUARDIAN', message: 'Atletas menores de 18 anos devem solicitar vínculo pelo responsável legal.' }, { status: 403 });
      }
      if (await hasAnyActiveLink(player.id)) {
        return NextResponse.json({ error: 'CONFLICT', message: 'Você já possui um vínculo ativo com um clube ou treinador particular.' }, { status: 409 });
      }
      if (await hasAnyPendingLink(player.id)) {
        return NextResponse.json({ error: 'CONFLICT', message: 'Você já possui uma solicitação pendente aguardando aprovação.' }, { status: 409 });
      }

      const now = new Date();
      if ('coachUserId' in parsed.data) {
        if (parsed.data.coachUserId === user.id) return NextResponse.json({ error: 'NOT_FOUND', message: 'Treinador particular não encontrado.' }, { status: 404 });
        const err = await createCoachLinkRequest(parsed.data.coachUserId, player.id, now);
        if (err) return NextResponse.json({ error: err.error, message: err.message }, { status: err.status });
        return NextResponse.json({ success: true, status: 'PENDING' }, { status: 201 });
      }

      const { ctId } = parsed.data;
      const ct = await prisma.trainingCenter.findFirst({ where: { id: ctId, status: 'ACTIVE' }, select: { id: true } });
      if (!ct) return NextResponse.json({ error: 'NOT_FOUND', message: 'Clube não encontrado ou inativo.' }, { status: 404 });
      const existing = await prisma.playerCT.findFirst({ where: { playerId: player.id, ctId }, select: { status: true, since: true } });
      if (existing?.status === 'PENDING') return NextResponse.json({ error: 'CONFLICT', message: 'Solicitação já enviada e aguardando aprovação.' }, { status: 409 });
      await prisma.playerCT.upsert({
        where: { playerId_ctId: { playerId: player.id, ctId } },
        create: { playerId: player.id, ctId, status: 'PENDING', initiatedBy: 'ATHLETE', since: now },
        update: { status: 'PENDING', initiatedBy: 'ATHLETE', endedAt: null, ...(existing?.since ? {} : { since: now }) },
      });
      return NextResponse.json({ success: true, status: 'PENDING' }, { status: 201 });
    } catch (error) {
      logger.error('[ATLETA CLUB REQUESTS POST]', error);
      return reportApiError(error);
    }
  });
}
