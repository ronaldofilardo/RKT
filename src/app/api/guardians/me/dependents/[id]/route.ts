import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { formatZodMessage } from '@/lib/api-response.logic';
import { UpdateGuardianDependentSchema } from '@/schemas/guardian-dependent';
import { updateGuardianDependent } from './dependent-update.logic';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Corpo inválido' }, { status: 400 });
      }

      if ('cpf' in body || 'birthDate' in body) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'CPF e data de nascimento do dependente não podem ser alterados' },
          { status: 403 },
        );
      }

      const parsed = UpdateGuardianDependentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() },
          { status: 400 },
        );
      }

      if (parsed.data.name === undefined && parsed.data.nickname === undefined) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', message: 'Informe nome ou apelido para atualizar' },
          { status: 400 },
        );
      }

      const result = await updateGuardianDependent({
        guardianUserId: user.id,
        playerId: id,
        input: parsed.data,
      });

      if (!result.ok) {
        return NextResponse.json({ error: result.error, message: result.message }, { status: result.status });
      }

      return NextResponse.json({ ok: true, data: result.data }, { status: 200 });
    } catch (error) {
      logger.error('[GUARDIAN DEPENDENT PATCH]', error);
      return reportApiError(error);
    }
  });
}
