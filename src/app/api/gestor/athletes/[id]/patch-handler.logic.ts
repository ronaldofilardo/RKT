import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { formatZodMessage } from '@/lib/api-response.logic';
import { getPrismaUniqueTarget } from '@/lib/prisma-error.logic';
import { PatchSchema } from './patch-logic';
import { handleAthleteStatusPatch } from './athletes-status.logic';
import { assertAthleteUserCpfChangeAllowed } from './patch-identity-guard.logic';
import { persistAthletePatch } from './patch-persist.logic';
import { getCpfLast2 } from '@/core/athlete/cpf';
import { hashCpf } from '@/core/athlete/cpf-hash';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import type { RLSUser } from '@/lib/rls-context';

function isSingleStatusPatch(body: unknown): body is Record<string, unknown> {
  return Boolean(body && typeof body === 'object' && 'status' in body && Object.keys(body).length === 1);
}

function buildCpfPatchData(userId: string | null, cpfDigits: string): { cpf: string; cpfHash: string; cpfLast2: string } | Record<string, never> {
  if (userId || !cpfDigits) return {};
  return { cpf: cpfDigits, cpfHash: hashCpf(cpfDigits, getCpfHashPepper()), cpfLast2: getCpfLast2(cpfDigits) };
}

export async function handleAthletePatch(
  request: NextRequest, ctId: string, user: RLSUser, params: Promise<{ id: string }>,
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (isSingleStatusPatch(body)) return handleAthleteStatusPatch(ctId, user, params, body);

    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() }, { status: 400 });
    }
    const playerCT = await prisma.playerCT.findFirst({
      where: { OR: [{ id }, { playerId: id }, { player: { userId: id } }], ctId },
      include: { player: { include: { user: true } } },
    });
    if (!playerCT) return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado' }, { status: 404 });

    const userId = playerCT.player.user ? playerCT.player.userId : null;
    const cpfDigits = parsed.data.cpf.replace(/\D/g, '');
    if (userId && cpfDigits.length !== 11) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'cpf: CPF inválido', details: { formErrors: [], fieldErrors: { cpf: ['CPF inválido'] } } }, { status: 400 });
    }
    if (userId) {
      const cpfGuard = await assertAthleteUserCpfChangeAllowed({
        userId, ctId, currentCpf: playerCT.player.user?.cpf, nextCpf: cpfDigits,
        mustChangePassword: Boolean(playerCT.player.user?.mustChangePassword),
      });
      if (cpfGuard) return cpfGuard;
    }

    const birthYear = Number(/^(\d{4})/.exec(parsed.data.birthDate)?.[1]) || null;
    await persistAthletePatch({
      actorUserId: user.id, ctId, playerId: playerCT.player.id, userId, cpfDigits,
      cpfData: buildCpfPatchData(userId, cpfDigits), birthYear, data: parsed.data, fieldsUpdated: Object.keys(parsed.data),
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    const uniqueTarget = getPrismaUniqueTarget(error);
    if (uniqueTarget?.includes('cpf')) {
      return NextResponse.json({ error: 'CONFLICT', message: 'CPF já cadastrado para outro atleta.' }, { status: 409 });
    }
    logger.error('[ATHLETE PATCH]', error);
    return reportApiError(error);
  }
}
