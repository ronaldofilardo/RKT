import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getRLSUser, withRLSHandler } from '@/lib/auth';
import { getPlayerById } from '@/services/playerService';
import { versionConflictResponse } from '@/lib/optimistic-lock.logic';
import { putPlayerResponse } from './player-put.logic';
import { checkPlayerEditPermission } from './player-put-validation.logic';
import { assertPlayerSelfEditAllowed } from './player-minor-guard.logic';
import { getUserPersonalDataReadOnlyReason } from '@/services/user-personal-data-guard.service';
import { deletePlayerResponse } from './player-delete.logic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return withAccessHandler(request, 'athlete:search', null, async () => {
    try {
      const { id } = await params;
      const player = await getPlayerById(id);
      if (!player) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado' }, { status: 404 });
      }
      return NextResponse.json(player, { status: 200 });
    } catch (error) {
      logger.error('[PLAYERS GET BY ID]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withRLSHandler(request, 'ANNOTATOR', async () => {
    return putPlayerResponse(request, context);
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withRLSHandler(request, 'ANNOTATOR', async () => {
    return deletePlayerResponse(context);
  });
}

const PatchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  identityStatus: z.enum(['CONFIRMED', 'PROVISIONAL']).optional(),
  version: z.number().int().nonnegative().optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return withRLSHandler(request, 'ANNOTATOR', async () => {
    const { id } = await params;
    try {
      const body = await request.json();
      const parsed = PatchSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }
      const existing = await getPlayerById(id);
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado' }, { status: 404 });
      }
      const rlsUser = getRLSUser();
      const permission = checkPlayerEditPermission(existing as any, rlsUser, id);
      if (!permission.allowed) {
        return NextResponse.json({ error: 'FORBIDDEN', message: permission.message }, { status: 403 });
      }
      const isSelfEdit = Boolean(existing.userId && rlsUser?.id === existing.userId && rlsUser?.role !== 'ADMIN');
      const isClubOnly = isSelfEdit ? (await getUserPersonalDataReadOnlyReason(rlsUser!.id)) === 'CLUB_ONLY' : false;
      const selfGuard = assertPlayerSelfEditAllowed(existing, rlsUser, undefined, isClubOnly);
      if (!selfGuard.allowed) {
        return NextResponse.json({ error: 'FORBIDDEN', message: selfGuard.message }, { status: selfGuard.status });
      }
      const { version, ...fields } = parsed.data;
      const data = { ...fields, version: { increment: 1 } };
      if (version !== undefined) {
        const res = await prisma.player.updateMany({ where: { id, version }, data });
        if (res.count === 0) return versionConflictResponse();
        if (existing.userId && fields.name !== undefined) {
          await prisma.user.update({ where: { id: existing.userId }, data: { name: fields.name.trim() } });
        }
        const refreshed = await getPlayerById(id);
        return NextResponse.json(refreshed, { status: 200 });
      }
      const player = await prisma.player.update({ where: { id }, data });
      if (existing.userId && fields.name !== undefined) {
        await prisma.user.update({ where: { id: existing.userId }, data: { name: fields.name.trim() } });
      }
      return NextResponse.json(player, { status: 200 });
    } catch (error) {
      logger.error('[PLAYER PATCH]', error);
      return reportApiError(error);
    }
  });
}

