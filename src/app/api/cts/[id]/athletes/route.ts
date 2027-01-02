import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor } from '@/services/accessService';

const BodySchema = z.object({ playerId: z.string().min(1) });

async function resolveAccess(userId: string, ctId: string): Promise<'STAFF' | 'GESTOR' | null> {
  const actor = await getActor(userId);
  if (!actor || !actor.isActive) return null;
  const isPlatformStaff = actor.memberships.some(
    (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
  if (isPlatformStaff) return 'STAFF';
  const isGestor = actor.memberships.some(
    (m) => m.kind === 'GESTOR' && m.ctId === ctId && m.status === 'ACTIVE',
  );
  return isGestor ? 'GESTOR' : null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    if (!(await resolveAccess(user.id, id))) return NextResponse.json({ error: 'FORBIDDEN', message: 'Ação não permitida' }, { status: 403 });
    const items = await prisma.playerCT.findMany({
      where: { ctId: id },
      take: 100,
      orderBy: { player: { name: 'asc' } },
      select: {
        id: true, playerId: true, ctId: true, status: true, initiatedBy: true, since: true, endedAt: true,
        player: {
          select: {
            name: true,
            birthDate: true,
            guardianLinks: {
              where: { status: 'ACTIVE', revokedAt: null },
              select: {
                id: true,
                guardianUserId: true,
                relation: true,
                guardian: { select: { id: true, name: true, email: true } },
              },
            },
          },
        },
      },
    });
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    logger.error('[CT ATHLETES GET]', error);
    return reportApiError(error);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    const access = await resolveAccess(user.id, id);
    if (!access) return NextResponse.json({ error: 'FORBIDDEN', message: 'Ação não permitida' }, { status: 403 });

    const parsed = BodySchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

    const { playerId } = parsed.data;
    const player = await prisma.player.findUnique({ where: { id: playerId }, select: { id: true, createdByUserId: true } });
    if (!player) return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado' }, { status: 404 });

    const existing = await prisma.playerCT.findUnique({ where: { playerId_ctId: { playerId, ctId: id } }, select: { status: true } });
    const nextStatus = access === 'STAFF' || player.createdByUserId === user.id || existing?.status === 'ACTIVE'
      ? 'ACTIVE'
      : 'PENDING';

    const item = await prisma.playerCT.upsert({
      where: { playerId_ctId: { playerId, ctId: id } },
      create: { ctId: id, playerId, status: nextStatus, initiatedBy: 'GESTOR' },
      update: { status: nextStatus, ...(nextStatus === 'ACTIVE' ? { endedAt: null } : {}) },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    logger.error('[CT ATHLETE POST]', error);
    return reportApiError(error);
  }
}
