import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAccessHandler } from '@/lib/access-handler';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { flexibleIdValidator } from '@/schemas/common';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { getGestorCtId, denyGestor } from '../../_logic';
import { handleCoachDelete } from './coach-delete.logic';
import { handleCoachPatch } from './coach-patch.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de treinador inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;
      return await handleCoachDelete(ctId, user.id, parsedParams.data.id);
    } catch (error) {
      logger.error('[COACH DELETE]', error);
      return reportApiError(error);
    }
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de treinador inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;
      const body = await request.json().catch(() => null);
      return await handleCoachPatch(ctId, user.id, parsedParams.data.id, body);
    } catch (error) {
      logger.error('[COACH PATCH]', error);
      return reportApiError(error);
    }
  });
}
