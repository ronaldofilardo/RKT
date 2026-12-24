import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { versionConflictResponse } from '@/lib/optimistic-lock.logic';
import { getProfiles } from '@/core/access';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';
import { UserPatchSchema, resolveUserPatchConflict } from './user-patch.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });
const USER_SELECT = { id: true, name: true, email: true, cpf: true, role: true, isActive: true, canOperate: true, version: true, updatedAt: true } as const;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de usuário inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, 'platform:users:manage', async () => ({ targetsPlatform: await isProtectedTarget(id) }), async ({ user, actor }) => {
    try {
      const isCallerAdmin = getProfiles(actor).includes('ADMIN');
      if (!isCallerAdmin && (await isProtectedTarget(id))) {
        return NextResponse.json({ error: 'TARGET_NOT_ELIGIBLE', message: 'Suporte não pode editar contas protegidas' }, { status: 403 });
      }
      const parsed = UserPatchSchema.safeParse(await request.json());
      if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

      const existingUser = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true } });
      if (!existingUser) return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado' }, { status: 404 });
      if (parsed.data.email !== undefined && parsed.data.email.trim().toLowerCase() !== existingUser.email.toLowerCase()) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Alteração de e-mail não é permitida' }, { status: 403 });
      }

      const data = {
        name: parsed.data.name,
        cpf: parsed.data.cpf.replace(/\D/g, ''),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        ...(parsed.data.canOperate !== undefined ? { canOperate: parsed.data.canOperate } : {}),
        version: { increment: 1 },
      };
      let updatedUser;
      if (parsed.data.version !== undefined) {
        const res = await prisma.user.updateMany({ where: { id, version: parsed.data.version }, data });
        if (res.count === 0) return versionConflictResponse();
        updatedUser = await prisma.user.findUnique({ where: { id }, select: USER_SELECT });
        if (!updatedUser) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
      } else {
        updatedUser = await prisma.user.update({ where: { id }, data, select: USER_SELECT });
      }

      await prisma.auditLog.create({
        data: { actorUserId: user.id, action: 'GESTOR_DADOS_ATUALIZADOS_SUPORTE', resourceType: 'User', resourceId: updatedUser.id, meta: { name: parsed.data.name, cpf: parsed.data.cpf } },
      });
      return NextResponse.json(updatedUser, { status: 200 });
    } catch (error) {
      const conflict = resolveUserPatchConflict(error);
      if (conflict) return conflict;
      logger.error('[USER PATCH]', error);
      return reportApiError(error);
    }
  });
}
