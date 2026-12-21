import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

const BodySchema = z.object({ status: z.enum(['APPROVED', 'REJECTED']) });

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

      const claim = await prisma.$transaction(async (tx) => {
        const claimed = await tx.athleteClaim.updateMany({
          where: { id, status: 'PENDING' },
          data: { status: parsed.data.status, decidedByUserId: user.id },
        });
        if (claimed.count !== 1) return null;

        if (parsed.data.status === 'APPROVED') {
          await tx.player.update({
            where: { id: existing.playerId },
            data: { userId: existing.userId },
          });
        }
        await tx.auditLog.create({
          data: {
            actorUserId: user.id,
            action: `ATHLETE_CLAIM_${parsed.data.status}`,
            resourceType: 'AthleteClaim',
            resourceId: id,
          },
        });
        return { ...existing, status: parsed.data.status, decidedByUserId: user.id };
      });

      if (!claim) {
        return NextResponse.json({ error: 'CLAIM_ALREADY_DECIDED', message: 'Reivindicação já decidida' }, { status: 409 });
      }
      return NextResponse.json(claim, { status: 200 });
    } catch (error) {
      logger.error('[ATHLETE CLAIM DECIDE POST]', error);
      return reportApiError(error);
    }
  });
}
