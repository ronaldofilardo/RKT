import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor } from '@/services/accessService';
import { writeAuditLog } from '@/services/audit-log.service';
import { exportUserData } from '@/core/access/user-export.logic';
import { canManageTargetUser } from '../user-target-guard.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para exportar dados de outro usuário' }, { status: 403 });
      }
    }

    const data = await exportUserData(id);

    await writeAuditLog({
      actorUserId: user.id,
      action: 'USER_DATA_EXPORTED',
      resourceType: 'User',
      resourceId: id,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    logger.error('[USER EXPORT GET]', error);
    return reportApiError(error);
  }
}

