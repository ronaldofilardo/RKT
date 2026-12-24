import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { MATCH_SELECT } from './route-match-select';
import { fetchMatchPointExtras } from './route-get-extras.queries';
import { handleMatchPut } from './route-put.logic';
import { handleMatchDelete } from './route-delete.logic';
import { resolveGetMatchAccess, type LoadedMatchForGet } from './route-get-access.logic';
import { isCreatorOrActiveAnnotator } from '@/services/spectator-share.service';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, null, null, async ({ actor }) => {
    const match = await prisma.match.findFirst({
      where: { id, deletedAt: null },
      select: {
        ...MATCH_SELECT,
        annotationSessions: {
          select: { annotatorUserId: true },
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
    }

    const access = await resolveGetMatchAccess(actor, match as unknown as LoadedMatchForGet);
    if (!access.ok) return access.response;
    if (access.isTemplate) {
      return NextResponse.json({ ...match, myAnnotationId: access.myAnnotationId ?? null });
    }

    const [extras, canShare] = await Promise.all([
      fetchMatchPointExtras(id),
      match.createdByUserId === actor.userId
        ? Promise.resolve(true)
        : isCreatorOrActiveAnnotator(id, actor.userId).catch(() => false),
    ]);
    return NextResponse.json({ ...match, ...extras, canShare });
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, 'match:annotate', null, async ({ user, actor }) => {
    return handleMatchPut(request, user.id, id, actor);
  });
}

export const PATCH = PUT;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, 'match:annotate', null, async ({ user, actor }) => {
    return handleMatchDelete(request, user.id, id, actor);
  });
}
