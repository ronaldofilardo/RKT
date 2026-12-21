import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withUserHandler } from '@/lib/access-handler';
import { can } from '@/core/access';
import { getActor } from '@/services/accessService';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return withUserHandler(request, async ({ user }) => {
    const parsedParams = ParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de usuário inválido', details: parsedParams.error.flatten() }, { status: 400 });
    }
    const { id } = parsedParams.data;
    if (user.id !== id) {
      const actor = await getActor(user.id);
      if (!actor || !can(actor, 'platform:users:manage').allow) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Acesso negado' }, { status: 403 });
      }
    }
    try {
      const items = await prisma.membership.findMany({ where: { userId: id } });
      return NextResponse.json({ items }, { status: 200 });
    } catch (error) {
      logger.error('[USER MEMBERSHIPS GET]', error);
      return reportApiError(error);
    }
  });
}
