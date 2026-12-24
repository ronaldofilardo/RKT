import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { flexibleIdValidator } from '@/schemas/common';
import { withAccessHandler } from '@/lib/access-handler';
import { invalidateActor } from '@/services/accessService';
import { isMinor } from '@/core/access/age';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });
const DecisionSchema = z.object({ decision: z.enum(['ACCEPT', 'REJECT']) });

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de solicitação inválido.' }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, 'coach:athlete:list', null, async ({ user }) => {
    try {
      const particular = await prisma.membership.findFirst({
        where: { userId: user.id, kind: 'TREINADOR', ctId: null, status: 'ACTIVE' },
        select: { id: true },
      });
      if (!particular) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Apenas treinadores particulares.' }, { status: 403 });
      }

      const body = await request.json().catch(() => null);
      const parsedBody = DecisionSchema.safeParse(body);
      if (!parsedBody.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Decisão inválida.' }, { status: 400 });
      }

      const existing = await prisma.coachAthleteLink.findFirst({
        where: { id, coachUserId: user.id, status: 'PENDING', initiatedBy: { in: ['ATHLETE', 'GUARDIAN'] } },
        select: { id: true, playerId: true, player: { select: { userId: true, birthDate: true } } },
      });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Solicitação não encontrada.' }, { status: 404 });
      }

      const now = new Date();
      const { decision } = parsedBody.data;
      if (decision === 'ACCEPT') {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { createdAt: true, role: true, billingExempt: true, canOperate: true },
        });
        if (dbUser) {
          const billing = await resolveUserBillingState({
            userId: user.id, role: dbUser.role, createdAt: dbUser.createdAt,
            userBillingExempt: dbUser.billingExempt, canOperate: dbUser.canOperate,
            activeContextId: 'PARTICULAR', activeArea: 'TREINADOR_AVULSO', memberships: [],
          });
          if (!billing.canAddAthletes) {
            return NextResponse.json(
              { error: 'READ_ONLY_MODE', message: billing.message },
              { status: 403 },
            );
          }
        }
      }
      if (decision === 'ACCEPT' && isMinor(existing.player?.birthDate ?? null, now)) {
        const dataConsent = await withMinorTenantTx(
          { userId: user.id, activeArea: 'TREINADOR_AVULSO' },
          (tx) => tx.consentRecord.findFirst({
            where: { playerId: existing.playerId, purpose: 'DATA', revokedAt: null },
            select: { id: true },
          }),
        );
        if (!dataConsent) {
          return NextResponse.json(
            { error: 'DATA_CONSENT_REQUIRED', message: 'Consentimento DATA do responsável é obrigatório antes do aceite.' },
            { status: 403 },
          );
        }
      }

      const nextStatus = decision === 'ACCEPT' ? 'ACTIVE' : 'REJECTED';
      await prisma.$transaction(async (tx) => {
        await tx.coachAthleteLink.update({
          where: { id },
          data: { status: nextStatus, respondedAt: now, ...(nextStatus === 'REJECTED' ? { endedAt: now } : {}) },
        });
        await tx.auditLog.create({
          data: {
            actorUserId: user.id,
            action: `COACH_ATHLETE_REQUEST_${nextStatus}`,
            resourceType: 'CoachAthleteLink',
            resourceId: id,
          },
        });
      });

      invalidateActor(user.id);
      if (existing.player?.userId) invalidateActor(existing.player.userId);

      return NextResponse.json({ success: true, status: nextStatus });
    } catch (error) {
      logger.error('[COACH REQUESTS PUT]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
