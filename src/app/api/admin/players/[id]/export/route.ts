import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { exportAdminPlayerData } from '@/core/access/admin-player-export.logic';

export const dynamic = 'force-dynamic';
const ParamsSchema = z.object({ id: flexibleIdValidator });

/** Exportação exclusiva ADMIN de dados completos de atleta vinculado a clube/treinador inativo. */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'platform:ct:manage', null, async ({ user }) => {
    try {
      const parsed = ParamsSchema.safeParse(await context.params);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de atleta inválido.' }, { status: 400 });
      }
      const { id } = parsed.data;
      const reason = request.nextUrl.searchParams.get('reason')?.trim() || 'SOLICITACAO_TITULAR_INATIVO';

      const data = await exportAdminPlayerData(id);
      if (!data) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado.' }, { status: 404 });
      }

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          action: 'ADMIN_PLAYER_DATA_EXPORTED',
          resourceType: 'Player',
          resourceId: id,
          meta: { reason, matchesCount: data.matches.length },
        },
      });

      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      return reportApiError(error);
    }
  });
}
