import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import type { RLSUser } from '@/lib/rls-context';

const AthleteStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

/**
 * Alterna o vínculo do atleta no clube entre ACTIVE e INACTIVE,
 * preservando `since`, histórico de partidas e consentimentos ECA.
 */
export async function handleAthleteStatusPatch(
  ctId: string,
  user: RLSUser,
  params: Promise<{ id: string }>,
  body: Record<string, unknown>,
): Promise<NextResponse> {
  const parsed = AthleteStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', message: 'Status inválido para atleta' },
      { status: 400 },
    );
  }

  const { id } = await params;
  const playerCT = await prisma.playerCT.findFirst({
    where: {
      ctId,
      status: { in: ['ACTIVE', 'INACTIVE'] },
      OR: [{ id }, { playerId: id }, { player: { userId: id } }],
    },
    include: { player: { select: { id: true, name: true } } },
  });

  if (!playerCT) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Atleta não encontrado no elenco do clube' },
      { status: 404 },
    );
  }

  const nextStatus = parsed.data.status;
  await prisma.playerCT.update({
    where: { id: playerCT.id },
    data: {
      status: nextStatus,
      endedAt: nextStatus === 'INACTIVE' ? new Date() : null,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      action: nextStatus === 'INACTIVE' ? 'ATLETA_INATIVADO_ELENCO' : 'ATLETA_REATIVADO_ELENCO',
      resourceType: 'PlayerCT',
      resourceId: playerCT.id,
      ctId,
      meta: { playerId: playerCT.player.id, name: playerCT.player.name },
    },
  });

  return NextResponse.json({ ok: true, status: nextStatus, playerId: playerCT.player.id }, { status: 200 });
}
