import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { logger } from '@/lib/logger';
import { issueDependentFirstAccessLink } from './first-access-link.logic';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  email: z.string().trim().email('E-mail inválido.').max(160).optional(),
}).optional();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const { id } = await context.params;
      const raw = await request.json().catch(() => ({}));
      const parsed = BodySchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
      }
      const result = await issueDependentFirstAccessLink({
        actorUserId: user.id,
        playerId: id,
        requestedEmail: parsed.data?.email,
      });
      return NextResponse.json(result, { status: 201 });
    } catch (error) {
      logger.error('[GUARDIAN DEPENDENT FIRST ACCESS LINK POST]', error);
      return reportApiError(error);
    }
  });
}
