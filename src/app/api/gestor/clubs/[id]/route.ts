import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { versionConflictResponse } from '@/lib/optimistic-lock.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { getGestorCtId, denyGestor } from '../../_logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });
const ClubStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
  version: z.number().int().nonnegative().optional(),
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de clube inválido.', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');
  if (id !== ctId) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para alterar outro clube.' }, { status: 403 });
  }

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;
      const body = await request.json().catch(() => null);
      const parsedBody = ClubStatusSchema.safeParse(body);
      if (!parsedBody.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Status inválido.', details: parsedBody.error.flatten() }, { status: 400 });
      }
      const { status, version } = parsedBody.data;
      const club = await prisma.trainingCenter.findUnique({ where: { id } });
      if (!club) return NextResponse.json({ error: 'Club not found' }, { status: 404 });
      if (club.closureStatus === 'PENDING') {
        return NextResponse.json({ error: 'CLOSURE_PENDING', message: 'Há um pedido de encerramento em análise para este clube.' }, { status: 409 });
      }
      if (club.closureStatus === 'APPROVED' && status === 'ACTIVE') {
        return NextResponse.json({ error: 'CLUB_CLOSED', message: 'Clube encerrado permanentemente não pode ser reativado.' }, { status: 409 });
      }

      const data = { status, version: { increment: 1 } };
      let updated;
      if (version !== undefined) {
        const res = await prisma.trainingCenter.updateMany({ where: { id, version }, data });
        if (res.count === 0) return versionConflictResponse();
        updated = await prisma.trainingCenter.findUnique({ where: { id } });
        if (!updated) return NextResponse.json({ error: 'Club not found' }, { status: 404 });
      } else {
        updated = await prisma.trainingCenter.update({ where: { id }, data });
      }

      await prisma.auditLog.create({
        data: { actorUserId: user.id, action: status === 'ACTIVE' ? 'CLUBE_APROVADO' : 'CLUBE_SUSPENSO', resourceType: 'TrainingCenter', resourceId: updated.id, ctId, meta: { previousStatus: club.status, newStatus: status } },
      });
      return NextResponse.json(updated, { status: 200 });
    } catch (error) {
      logger.error('[GESTOR-CLUBS PATCH]', error);
      return reportApiError(error);
    }
  });
}
