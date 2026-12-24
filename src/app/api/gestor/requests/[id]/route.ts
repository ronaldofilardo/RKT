import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { getGestorCtId, denyGestor } from '../../_logic';
import { withAccessHandler } from '@/lib/access-handler';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { invalidateActor } from '@/services/accessService';
import { isMinor } from '@/core/access/age';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const ParamsSchema = z.object({ id: flexibleIdValidator });
const RequestDecisionSchema = z.object({ decision: z.enum(['ACCEPT', 'REJECT']) });

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de solicitação inválido.', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado.');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;

      const body = await request.json().catch(() => ({}));
      const parsedBody = RequestDecisionSchema.safeParse(body);
      if (!parsedBody.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Decisão inválida.', details: parsedBody.error.flatten() }, { status: 400 });
      }
      const { decision } = parsedBody.data;

      const existing = await prisma.playerCT.findFirst({
        where: { id, ctId, status: 'PENDING', initiatedBy: { not: 'GESTOR' } },
        select: { id: true, playerId: true, player: { select: { userId: true, birthDate: true } } },
      });
      if (!existing) return NextResponse.json({ error: 'NOT_FOUND', message: 'Solicitação não encontrada.' }, { status: 404 });

      const now = new Date();
      if (decision === 'ACCEPT') {
        if (isMinor(existing.player?.birthDate ?? null, now)) {
          const dataConsent = await withMinorTenantTx(
            { userId: user.id, ctId, activeArea: 'GESTOR' },
            (tx) => tx.consentRecord.findFirst({ where: { playerId: existing.playerId, purpose: 'DATA', revokedAt: null }, select: { id: true } }),
          );
          if (!dataConsent) return NextResponse.json({ error: 'DATA_CONSENT_REQUIRED', message: 'Consentimento DATA do responsável é obrigatório.' }, { status: 403 });
        }
        await prisma.$transaction(async (tx) => {
          await tx.playerCT.update({ where: { id }, data: { status: 'ACTIVE', since: now } });
          if (typeof tx.membership?.findMany === 'function' && typeof tx.coachAthleteLink?.createMany === 'function') {
            const coaches = await tx.membership.findMany({ where: { ctId, kind: 'TREINADOR', status: 'ACTIVE' }, select: { userId: true } });
            if (coaches.length > 0) await tx.coachAthleteLink.createMany({ data: coaches.map((c) => ({ coachUserId: c.userId, playerId: existing.playerId, status: 'ACTIVE' })), skipDuplicates: true });
          }
          await tx.auditLog.create({ data: { actorUserId: user.id, action: 'CT_ATHLETE_REQUEST_ACCEPTED', resourceType: 'PlayerCT', resourceId: id, ctId } });
        });
        if (existing.player?.userId) invalidateActor(existing.player.userId);
        return NextResponse.json({ success: true, status: 'ACTIVE' });
      }

      await prisma.$transaction(async (tx) => {
        await tx.playerCT.update({
          where: { id },
          data: { status: 'REJECTED', endedAt: now },
        });
        await tx.auditLog.create({
          data: {
            actorUserId: user.id,
            action: 'CT_ATHLETE_REQUEST_REJECTED',
            resourceType: 'PlayerCT',
            resourceId: id,
            ctId,
          },
        });
      });
      return NextResponse.json({ success: true, status: 'REJECTED' });
    } catch (error) {
      logger.error('[GESTOR REQUESTS PUT]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
