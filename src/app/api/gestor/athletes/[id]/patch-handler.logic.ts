import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { formatZodMessage } from '@/lib/api-response.logic';
import { PatchSchema } from './patch-logic';
import { handleAthleteStatusPatch } from './athletes-status.logic';
import { assertAthleteUserCpfChangeAllowed } from './patch-identity-guard.logic';
import { getCpfLast2, hashCpf } from '@/core/athlete/cpf';
import { getCpfHashPepper } from '@/lib/env-cpf-pepper.logic';
import type { RLSUser } from '@/lib/rls-context';

export async function handleAthletePatch(
  request: NextRequest, ctId: string, user: RLSUser, params: Promise<{ id: string }>,
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (body && typeof body === 'object' && 'status' in body && Object.keys(body).length === 1) {
      return handleAthleteStatusPatch(ctId, user, params, body as Record<string, unknown>);
    }
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const playerCT = await prisma.playerCT.findFirst({
      where: { OR: [{ id }, { playerId: id }, { player: { userId: id } }], ctId },
      include: { player: { include: { user: true } } },
    });
    if (!playerCT) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Atleta não encontrado' },
        { status: 404 },
      );
    }

    const userId = playerCT.player.user ? playerCT.player.userId : null;
    const cpfDigits = parsed.data.cpf.replace(/\D/g, '');
    if (userId && cpfDigits.length !== 11) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'cpf: CPF inválido', details: { formErrors: [], fieldErrors: { cpf: ['CPF inválido'] } } },
        { status: 400 },
      );
    }

    let cpfData: { cpf: string; cpfHash: string; cpfLast2: string } | Record<string, never> = {};
    if (!userId && cpfDigits) {
      cpfData = { cpf: cpfDigits, cpfHash: hashCpf(cpfDigits, getCpfHashPepper()), cpfLast2: getCpfLast2(cpfDigits) };
    }

    const birthYear = Number(/^(\d{4})/.exec(parsed.data.birthDate)?.[1]) || null;

    if (userId) {
      const cpfGuard = await assertAthleteUserCpfChangeAllowed({
        userId,
        ctId,
        currentCpf: playerCT.player.user?.cpf,
        nextCpf: cpfDigits,
        mustChangePassword: Boolean(playerCT.player.user?.mustChangePassword),
      });
      if (cpfGuard) return cpfGuard;
      await prisma.user.update({
        where: { id: userId },
        data: {
          name: parsed.data.name,
          cpf: cpfDigits,
        },
      });
    }

    await prisma.player.update({
      where: { id: playerCT.player.id },
      data: {
        name: parsed.data.name,
        gender: parsed.data.gender,
        dominance: parsed.data.dominance,
        backhand: parsed.data.backhand ?? null,
        rankings: (parsed.data.rankings ?? undefined) as Prisma.InputJsonValue | undefined,
        birthDate: parsed.data.birthDate ? new Date(parsed.data.birthDate) : null,
        ...(birthYear ? { age: new Date().getFullYear() - birthYear } : {}),
        ...cpfData,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorUserId: user.id,
        action: 'ATLETA_DADOS_ATUALIZADOS',
        resourceType: 'Player',
        resourceId: playerCT.player.id,
        ctId,
        meta: { sanitized: true, fieldsUpdated: Object.keys(parsed.data) },
      },
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    logger.error('[ATHLETE PATCH]', error);
    return reportApiError(error);
  }
}
