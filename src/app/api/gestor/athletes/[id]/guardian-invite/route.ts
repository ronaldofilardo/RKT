import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { getGestorCtId, denyGestor } from '../../../_logic';
import { reissueGuardianInvite } from './guardian-invite-reissue.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });
const BodySchema = z.object({
  guardianName: z.string().min(2).max(120).optional(),
  guardianCpf: z.string().optional(),
  guardianPhone: z.string().max(30).optional(),
  guardianContact: z.string().max(120).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de atleta inválido' }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;

      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = BodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsedBody.error.flatten() }, { status: 400 });
      }

      const result = await reissueGuardianInvite({
        ctId,
        idOrPlayerId: parsedParams.data.id,
        actorUserId: user.id,
        ...parsedBody.data,
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error, message: result.message }, { status: result.status });
      }

      return NextResponse.json(result, { status: 201 });
    } catch (error) {
      logger.error('[GESTOR GUARDIAN INVITE REISSUE]', error);
      return reportApiError(error);
    }
  });
}
