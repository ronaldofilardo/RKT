import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { isMinor } from '@/core/access/age';
import { mergePlayersInTx } from '@/services/player-merge.logic';
import { writeAuditLog } from '@/services/audit-log.service';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';

const BodySchema = z.object({ status: z.enum(['APPROVED', 'REJECTED']) });
const MERGE_CONFLICTS = new Set([
  'MERGE_MATCH_IN_PROGRESS', 'MERGE_SELF_COLLISION', 'ALREADY_MERGED', 'TARGET_ALREADY_MERGED',
]);

function isKnownMinorPlayer(p?: { birthDate?: Date | null; age?: number | null } | null): boolean {
  if (!p) return false;
  if (p.birthDate) return isMinor(p.birthDate);
  return typeof p.age === 'number' && p.age < 18;
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });

    const parsed = BodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

    const [existing, linkOrigin] = await Promise.all([
      prisma.athleteClaim.findUnique({
        where: { id },
        select: { id: true, userId: true, playerId: true, status: true, player: { select: { birthDate: true, age: true } } },
      }),
      prisma.auditLog.findFirst({ where: { resourceType: 'AthleteClaim', resourceId: id, action: 'ATHLETE_CLAIM_LINK_POOL_REQUESTED' }, select: { id: true } }),
    ]);
    if (!existing || existing.userId !== user.id || existing.status !== 'PENDING') {
      return NextResponse.json({ error: 'CLAIM_NOT_FOUND', message: 'Solicitação não encontrada ou já respondida.' }, { status: 404 });
    }
    if (!linkOrigin) {
      return NextResponse.json({ error: 'SUPPORT_APPROVAL_REQUIRED', message: 'Esta reivindicação aguarda aprovação do suporte.' }, { status: 403 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.athleteClaim.updateMany({
        where: { id, userId: user.id, status: 'PENDING' },
        data: { status: parsed.data.status, decidedByUserId: user.id },
      });
      if (updated.count !== 1) return null;

      let mergedIntoId: string | null = null;
      if (parsed.data.status === 'APPROVED') {
        const ownPlayer = await tx.player.findUnique({ where: { userId: user.id }, select: { id: true, birthDate: true, age: true } });
        if (isKnownMinorPlayer(existing.player) || isKnownMinorPlayer(ownPlayer)) {
          throw new Error('MINOR_REQUIRES_GUARDIAN');
        }
        if (ownPlayer && ownPlayer.id !== existing.playerId) {
          const mergeRes = await mergePlayersInTx(tx, {
            sourceId: existing.playerId, targetId: ownPlayer.id, actorUserId: user.id, excludeClaimId: id,
          });
          mergedIntoId = mergeRes.mergedIntoId;
        } else {
          const bound = await tx.player.updateMany({
            where: { id: existing.playerId, userId: null, mergedIntoId: null },
            data: { userId: user.id, identityStatus: 'CONFIRMED' },
          });
          if (bound.count !== 1) throw new Error('ALREADY_MERGED');
        }
      }

      await writeAuditLog(
        {
          actorUserId: user.id,
          action: `ATHLETE_CLAIM_SELF_${parsed.data.status}`,
          resourceType: 'AthleteClaim',
          resourceId: id,
          meta: { playerId: existing.playerId, mergedIntoId },
        },
        tx,
      );
      return { id, status: parsed.data.status, mergedIntoId };
    });

    if (!result) return NextResponse.json({ error: 'CLAIM_ALREADY_DECIDED', message: 'Solicitação já respondida.' }, { status: 409 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof Error && error.message === 'MINOR_REQUIRES_GUARDIAN') {
      return NextResponse.json({ error: error.message, message: 'Vínculo de menores exige responsável legal.' }, { status: 403 });
    }
    if (error instanceof Error && MERGE_CONFLICTS.has(error.message)) {
      return NextResponse.json({ error: error.message, message: 'Não foi possível unificar o histórico agora.' }, { status: 409 });
    }
    logger.error('[ATHLETE CLAIM RESPOND POST]', error);
    return reportApiError(error);
  }
}
