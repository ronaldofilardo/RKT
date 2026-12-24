import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { getProfiles } from '@/core/access';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';
import { UpdateUserInputSchema } from '@/schemas/user';
import { updateUser, deleteUser } from '@/services/adminService';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAccessHandler(
    request,
    'platform:users:manage',
    async () => ({ targetsPlatform: await isProtectedTarget((await params).id) }),
    async ({ actor }) => {
      try {
        const { id } = await params;
        const isCallerAdmin = getProfiles(actor).includes('ADMIN');
        if (!isCallerAdmin && (await isProtectedTarget(id))) {
        return NextResponse.json(
          { error: 'TARGET_NOT_ELIGIBLE', message: 'Suporte não pode editar contas protegidas' },
          { status: 403 }
        );
      }

      const parsedBody = UpdateUserInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsedBody.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', message: parsedBody.error.issues[0]?.message ?? 'Dados inválidos' },
          { status: 400 }
        );
      }

      const { email, ...safePayload } = parsedBody.data;
      if (email !== undefined) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Alteração de e-mail não é permitida' },
          { status: 403 }
        );
      }
      if (!isCallerAdmin && safePayload.role !== undefined) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Suporte não pode alterar perfil de acesso' },
          { status: 403 }
        );
      }

      const result = await updateUser(id, safePayload);
      if ('error' in result) {
        if (result.error === 'USER_NOT_FOUND') return NextResponse.json({ error: 'USER_NOT_FOUND' }, { status: 404 });
        if (result.error === 'DUPLICATE_ENTRY') {
          return NextResponse.json({ error: 'CONFLICT', message: 'CPF já cadastrado para outro usuário' }, { status: 409 });
        }
        return NextResponse.json({ error: result.error }, { status: 500 });
      }

      return NextResponse.json(result);
    } catch (error) {
      logger.error('[ADMIN USER PATCH]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAccessHandler(
    request,
    'platform:users:manage',
    async () => ({ targetsPlatform: await isProtectedTarget((await params).id) }),
    async ({ actor }) => {
      try {
        const { id } = await params;
        if (!getProfiles(actor).includes('ADMIN') && (await isProtectedTarget(id))) {
        return NextResponse.json(
          { error: 'TARGET_NOT_ELIGIBLE', message: 'Suporte não pode excluir contas protegidas' },
          { status: 403 }
        );
      }

      const result = await deleteUser(id);
      if ('error' in result) {
        if (result.error === 'USER_NOT_FOUND') return NextResponse.json({ error: 'USER_NOT_FOUND' }, { status: 404 });
        return NextResponse.json({ error: result.error }, { status: 500 });
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      logger.error('[ADMIN USER DELETE]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
