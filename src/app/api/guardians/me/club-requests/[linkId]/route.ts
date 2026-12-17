import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { decideClubRequestByGuardian } from '../club-request-decision.logic';

const ParamsSchema = z.object({ linkId: flexibleIdValidator });
const BodySchema = z.object({ decision: z.enum(['ACCEPT', 'REJECT']) });

/** PUT /api/guardians/me/club-requests/[linkId] — responsável aceita/recusa convite de clube (`initiatedBy === 'GESTOR'`). */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ linkId: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID inválido.' }, { status: 400 });
  }

  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const body = await request.json().catch(() => ({}));
      const parsedBody = BodySchema.safeParse(body);
      if (!parsedBody.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Decisão inválida.' }, { status: 400 });
      }

      const result = await decideClubRequestByGuardian({
        linkId: parsedParams.data.linkId,
        guardianUserId: user.id,
        decision: parsedBody.data.decision,
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error, message: result.message }, { status: result.status });
      }
      return NextResponse.json({ ok: true, status: result.status });
    } catch (error) {
      logger.error('[GUARDIAN CLUB REQUEST PUT]', error);
      return reportApiError(error);
    }
  });
}
