import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { mergePlayersInTx } from '@/services/player-merge.logic';
import { writeAuditLog } from '@/services/audit-log.service';

const BodySchema = z.object({ status: z.enum(['APPROVED', 'REJECTED']) });

const MERGE_CONFLICT_CODES = new Set([
  'MERGE_MATCH_IN_PROGRESS',
  'MERGE_SELF_COLLISION',
  'ALREADY_MERGED',
  'TARGET_ALREADY_MERGED',
]);

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAccessHandler(request, 'support:account:assist', null, async ({ user }) => {
    try {
      const parsed = BodySchema.safeParse(await request.json());
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }

      const existing = await prisma.athleteClaim.findUnique({ where: { id } });
      if (!existing || existing.status !== 'PENDING') {
        return NextResponse.json({ error: 'CLAIM_NOT_FOUND', message: 'Reivindicação inexistente ou já decidida' }, { status: 404 });
      }

      const result = await prisma.$transaction(async (tx) => {
        const claimed = await tx.athleteClaim.updateMany({
          where: { id, status: 'PENDING' },
          data: { status: parsed.data.status, decidedByUserId: user.id },
        });
        if (claimed.count !== 1) return null;

        let mergedIntoId: string | null = null;
        if (parsed.data.status === 'APPROVED') {
          const existingUserPlayer = await tx.player.findUnique({
            where: { userId: existing.userId },
            select: { id: true },
          });
          if (existingUserPlayer && existingUserPlayer.id !== existing.playerId) {
            const mergeRes = await mergePlayersInTx(tx, {
              sourceId: existing.playerId,
              targetId: existingUserPlayer.id,
              actorUserId: user.id,
              excludeClaimId: id,
            });
            mergedIntoId = mergeRes.mergedIntoId;
          } else {
            const bound = await tx.player.updateMany({
              where: { id: existing.playerId, userId: null, mergedIntoId: null },
              data: { userId: existing.userId, identityStatus: 'CONFIRMED' },
            });
            if (bound.count !== 1) throw new Error('ALREADY_MERGED');
          }
        }

        await writeAuditLog(
          {
            actorUserId: user.id,
            action: `ATHLETE_CLAIM_${parsed.data.status}`,
            resourceType: 'AthleteClaim',
            resourceId: id,
            meta: { playerId: existing.playerId, claimUserId: existing.userId, mergedIntoId },
          },
          tx,
        );
        return { ...existing, status: parsed.data.status, decidedByUserId: user.id, mergedIntoId };
      });

      if (!result) {
        return NextResponse.json({ error: 'CLAIM_ALREADY_DECIDED', message: 'Reivindicação já decidida' }, { status: 409 });
      }
      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      if (error instanceof Error && MERGE_CONFLICT_CODES.has(error.message)) {
        return NextResponse.json({ error: error.message, message: 'Conflito ao mesclar histórico do atleta' }, { status: 409 });
      }
      logger.error('[ATHLETE CLAIM DECIDE POST]', error);
      return reportApiError(error);
    }
  });
}
