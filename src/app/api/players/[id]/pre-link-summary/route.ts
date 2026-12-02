import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { flexibleIdValidator } from '@/schemas/common';
import { withAccessHandler } from '@/lib/access-handler';
import { checkMinorDataConsent, computePreLinkSummary, resolveActiveLinkSince } from './pre-link-summary.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsed = ParamsSchema.safeParse(await params);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de atleta inválido.' }, { status: 400 });
  }
  const { id: playerId } = parsed.data;

  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const since = await resolveActiveLinkSince(user.id, playerId);
      if (!since) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem vínculo ativo com este atleta.' }, { status: 403 });
      }

      const player = await prisma.player.findUnique({ where: { id: playerId }, select: { id: true, birthDate: true } });
      if (!player) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado.' }, { status: 404 });
      }

      const allowed = await checkMinorDataConsent(playerId, player.birthDate);
      if (!allowed) {
        return NextResponse.json({ error: 'DATA_CONSENT_REQUIRED', message: 'Consentimento DATA pendente.' }, { status: 403 });
      }

      const summary = await computePreLinkSummary(playerId, since);
      return NextResponse.json({ data: summary }, { status: 200 });
    } catch (error) {
      logger.error('[PRE LINK SUMMARY GET]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
