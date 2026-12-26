import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cleanupCoachClubDeactivation } from './coach-deactivation-cleanup.logic';

export async function handleCoachDelete(
  ctId: string,
  actorUserId: string,
  id: string,
): Promise<NextResponse> {
  const membership = await prisma.membership.findFirst({
    where: {
      OR: [{ id }, { userId: id }],
      kind: 'TREINADOR',
      ctId,
      status: { in: ['ACTIVE', 'SUSPENDED'] },
    },
    include: { user: true },
  });

  if (!membership || !membership.user) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Treinador não encontrado no clube' },
      { status: 404 },
    );
  }

  await prisma.membership.update({
    where: { id: membership.id },
    data: {
      status: 'ENDED',
      endedAt: new Date(),
      endedReason: 'GESTOR_REMOVED',
      endedByUserId: actorUserId,
    },
  });

  await cleanupCoachClubDeactivation(membership.userId, ctId, actorUserId);

  await prisma.auditLog.create({
    data: {
      actorUserId,
      action: 'TREINADOR_DELETADO',
      resourceType: 'Membership',
      resourceId: membership.id,
      ctId,
      meta: { coachId: membership.userId, coachName: membership.user.name },
    },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
