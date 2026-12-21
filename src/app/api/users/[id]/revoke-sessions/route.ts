import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor, bumpSessionVersion } from '@/services/accessService';
import { canManageTargetUser } from '../user-target-guard.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de usuário inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Token de acesso requerido' }, { status: 401 });
    }

    const isSelf = user.id === id;
    if (!isSelf) {
      const actor = await getActor(user.id);
      if (!actor || !(await canManageTargetUser(actor, id))) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para revogar sessões deste usuário' }, { status: 403 });
      }
    }

    await bumpSessionVersion(id);
    const updated = await prisma.user.findUnique({
      where: { id },
      select: { id: true, sessionVersion: true },
    });
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    logger.error('[USER REVOKE SESSIONS POST]', error);
    return reportApiError(error);
  }
}

