import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { isMinor } from '@/core/access/age';
import { writeAuditLog } from '@/services/audit-log.service';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';

const BodySchema = z.object({
  avulsoPlayerId: z.string().min(1),
  targetPlayerId: z.string().min(1),
});

function isKnownMinorPlayer(p: { birthDate?: Date | null; age?: number | null }): boolean {
  if (p.birthDate) return isMinor(p.birthDate);
  return typeof p.age === 'number' && p.age < 18;
}

function validateLinkPoolPair(
  userId: string,
  avulso: { userId: string | null; mergedIntoId: string | null; createdByUserId: string | null; identityStatus: string; birthDate: Date | null; age: number | null } | null,
  target: { userId: string | null; mergedIntoId: string | null; poolVisible: boolean; birthDate: Date | null; age: number | null } | null,
): NextResponse | null {
  if (!avulso || avulso.mergedIntoId || avulso.userId || avulso.identityStatus !== 'PROVISIONAL') {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta avulso não encontrado.' }, { status: 404 });
  }
  if (avulso.createdByUserId !== userId) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Apenas quem criou este atleta avulso pode vinculá-lo.' }, { status: 403 });
  }
  if (!target || target.mergedIntoId || !target.userId || !target.poolVisible) {
    return NextResponse.json({ error: 'TARGET_NOT_AVAILABLE', message: 'Atleta de destino não está disponível no pool público.' }, { status: 404 });
  }
  if (isKnownMinorPlayer(avulso) || isKnownMinorPlayer(target)) {
    return NextResponse.json({ error: 'MINOR_REQUIRES_GUARDIAN', message: 'Vínculo de menores exige intermediação do responsável legal.' }, { status: 403 });
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });

    const parsed = BodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

    const { avulsoPlayerId, targetPlayerId } = parsed.data;
    if (avulsoPlayerId === targetPlayerId) {
      return NextResponse.json({ error: 'SAME_PLAYER', message: 'Selecione um atleta diferente.' }, { status: 400 });
    }

    const [avulso, target] = await Promise.all([
      prisma.player.findUnique({
        where: { id: avulsoPlayerId },
        select: { id: true, name: true, userId: true, mergedIntoId: true, createdByUserId: true, identityStatus: true, birthDate: true, age: true },
      }),
      prisma.player.findUnique({
        where: { id: targetPlayerId },
        select: { id: true, name: true, userId: true, mergedIntoId: true, poolVisible: true, birthDate: true, age: true },
      }),
    ]);

    const pairError = validateLinkPoolPair(user.id, avulso, target);
    if (pairError || !avulso || !target?.userId) return pairError ?? NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

    const existing = await prisma.athleteClaim.findFirst({
      where: { userId: target.userId, playerId: avulso.id, status: 'PENDING' },
    });
    if (existing) {
      return NextResponse.json({ error: 'CONFLICT', message: 'Já existe uma solicitação de vínculo pendente para este atleta.' }, { status: 409 });
    }

    const claim = await prisma.$transaction(async (tx) => {
      const created = await tx.athleteClaim.create({
        data: { userId: target.userId as string, playerId: avulso.id, status: 'PENDING' },
      });
      await writeAuditLog(
        {
          actorUserId: user.id,
          action: 'ATHLETE_CLAIM_LINK_POOL_REQUESTED',
          resourceType: 'AthleteClaim',
          resourceId: created.id,
          meta: { avulsoPlayerId: avulso.id, targetPlayerId: target.id, targetUserId: target.userId },
        },
        tx,
      );
      return created;
    });

    return NextResponse.json(claim, { status: 201 });
  } catch (error) {
    logger.error('[ATHLETE CLAIM LINK POOL POST]', error);
    return reportApiError(error);
  }
}
