import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { writeAuditLog } from '@/services/audit-log.service';
import { confirmClubClosure } from './closure-confirm.logic';

const DecisionSchema = z.object({ decision: z.enum(['CONFIRM', 'REJECT']) });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAccessHandler(request, 'platform:memberships:manage', () => ({ targetsPlatform: false }), async ({ user }) => {
    try {
      const body = await validatedRequest(request, DecisionSchema);
      const ct = await prisma.trainingCenter.findUnique({
        where: { id },
        select: { id: true, name: true, closureStatus: true, closureReason: true },
      });
      if (!ct) return NextResponse.json({ error: 'NOT_FOUND', message: 'Academia não encontrada.' }, { status: 404 });
      if (ct.closureStatus !== 'PENDING') {
        return NextResponse.json({ error: 'NOT_PENDING', message: 'Não há pedido de encerramento pendente.' }, { status: 409 });
      }

      const now = new Date();
      if (body.decision === 'REJECT') {
        const claimed = await prisma.trainingCenter.updateMany({
          where: { id, closureStatus: 'PENDING' },
          data: { closureStatus: 'REJECTED', closureDecidedAt: now, closureDecidedByUserId: user.id },
        });
        if (claimed.count !== 1) return NextResponse.json({ error: 'NOT_PENDING', message: 'Pedido já decidido.' }, { status: 409 });
        await writeAuditLog({ actorUserId: user.id, ctId: id, action: 'CLUB_CLOSURE_REJECTED', resourceType: 'TrainingCenter', resourceId: id, meta: {} });
        return NextResponse.json({ ok: true, decision: 'REJECT' });
      }

      return await confirmClubClosure({ ctId: id, closureReason: ct.closureReason, actorUserId: user.id, now });
    } catch (error) {
      return reportApiError(error);
    }
  });
}
