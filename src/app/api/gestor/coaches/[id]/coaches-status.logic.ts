import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';
import { cleanupCoachClubDeactivation } from './coach-deactivation-cleanup.logic';

const CoachStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

export async function handleCoachStatusPatch(
  ctId: string,
  actorUserId: string,
  id: string,
  body: Record<string, unknown>,
): Promise<NextResponse> {
  const parsed = CoachStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', message: 'Status inválido para treinador' },
      { status: 400 },
    );
  }

  const membership = await prisma.membership.findFirst({
    where: {
      OR: [{ id }, { userId: id }],
      kind: 'TREINADOR',
      ctId,
      status: { in: ['ACTIVE', 'SUSPENDED'] },
    },
    include: { user: { select: { id: true, name: true } } },
  });

  if (!membership || !membership.user) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Treinador não encontrado no clube' },
      { status: 404 },
    );
  }

  const nextStatus = parsed.data.status;
  await prisma.membership.update({
    where: { id: membership.id },
    data: {
      status: nextStatus,
      endedAt: nextStatus === 'SUSPENDED' ? new Date() : null,
    },
  });

  if (nextStatus === 'SUSPENDED') {
    await cleanupCoachClubDeactivation(membership.userId, ctId, actorUserId);
  } else {
    invalidateActor(membership.userId);
    invalidateSessionCache(membership.userId);
  }

  await prisma.auditLog.create({
    data: {
      actorUserId,
      action: nextStatus === 'SUSPENDED' ? 'TREINADOR_INATIVADO' : 'TREINADOR_REATIVADO',
      resourceType: 'Membership',
      resourceId: membership.id,
      ctId,
      meta: { coachId: membership.userId, coachName: membership.user.name },
    },
  });

  return NextResponse.json({ ok: true, status: nextStatus }, { status: 200 });
}
