import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { emitMatchEvent } from '@/lib/match-events';
import { recordMatchAudit } from '@/services/match-audit.service';

const VoidReasonSchema = z.string().trim().min(1).max(200);

async function resolveVoidReason(request?: NextRequest): Promise<string | null> {
  if (!request) return null;
  const queryReason = request.nextUrl?.searchParams?.get('reason');
  const parsedQuery = VoidReasonSchema.safeParse(queryReason);
  if (parsedQuery.success) return parsedQuery.data;

  const body = await request.json().catch(() => null);
  if (body && typeof body === 'object' && 'reason' in body) {
    const parsedBody = VoidReasonSchema.safeParse((body as { reason?: unknown }).reason);
    if (parsedBody.success) return parsedBody.data;
  }
  return null;
}

export async function deletePointLog(
  { params }: { params: Promise<{ id: string; pointId: string }> },
  request?: NextRequest,
  actorUserId?: string | null,
) {
  try {
    const { id, pointId } = await params;
    const voidReason = await resolveVoidReason(request);
    const voidedAt = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const claimed = await tx.pointLog.updateMany({
        where: { id: pointId, matchId: id, voidedAt: null },
        data: {
          voidedAt,
          sequenceNumber: null,
          voidedByUserId: actorUserId ?? null,
          voidReason,
        },
      });
      if (claimed.count !== 1) return null;

      await tx.match.update({
        where: { id },
        data: { version: { increment: 1 } },
      });
      return { voidedAt };
    });

    if (!updated) {
      return NextResponse.json({ error: 'POINT_NOT_FOUND' }, { status: 404 });
    }

    emitMatchEvent(id, 'state_changed', { action: 'point_voided', pointId });
    await recordMatchAudit({
      action: 'POINT_VOIDED',
      matchId: id,
      actorUserId: actorUserId ?? null,
      meta: { pointId, voidReason, via: 'DELETE' },
    });

    return NextResponse.json({ success: true, voidedAt: updated.voidedAt });
  } catch (error) {
    logger.error('[VOID POINT]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
