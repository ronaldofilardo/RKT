import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { CreatePlayerInputSchema } from '@/schemas/player';
import { createPlayer } from '@/services/playerService';
import { getActor } from '@/services/accessService';
import { actorCtIds } from '@/core/access/pool';
import { assertCtWritable } from '@/services/ct-billing-guard';
import {
  actorCreatingProfile,
  fetchClubNameForCt,
  isMinorPlayerInput,
  minorCreationForbiddenMessage,
} from './players-post-preflight.logic';

export async function createPlayerFromPost(
  body: unknown,
  userId: string,
): Promise<NextResponse> {
  try {
    const parsed = CreatePlayerInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          data: {
            error: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message ?? 'Dados inválidos',
            details: parsed.error.issues,
          },
        },
        { status: 400 },
      );
    }

    const { myClub, isAvulso, ctId, cpf, ...playerData } = parsed.data;

    const actor = await getActor(userId);
    if (!actor || !actor.isActive) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Conta inativa ou inexistente' },
        { status: 403 },
      );
    }

    const creatingProfile = actorCreatingProfile(actor);
    if (creatingProfile !== 'GESTOR' && isMinorPlayerInput({ ...playerData, isAvulso })) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: minorCreationForbiddenMessage(creatingProfile) },
        { status: 403 },
      );
    }
    const cts = actorCtIds(actor);
    const isAvulsoCoach = creatingProfile === 'TREINADOR' && cts.length === 0;
    const shouldLink = !isAvulso && Boolean(myClub || ctId);

    let resolvedCtId: string | null = null;
    if (shouldLink) {
      if (myClub && cts.length === 0 && !isAvulsoCoach) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Ator sem Academia vinculada para modo "Meu clube"' },
          { status: 403 },
        );
      }
      if (ctId && !cts.includes(ctId)) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Sem permissão para vincular atleta a esta Academia' },
          { status: 403 },
        );
      }
      if (cts.length > 1 && !ctId) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', message: 'Academia obrigatória quando o ator tem mais de uma Academia vinculada' },
          { status: 400 },
        );
      }
      resolvedCtId = ctId ?? cts[0] ?? null;
    }

    if (!isAvulso && resolvedCtId) {
      const blocked = await assertCtWritable(resolvedCtId);
      if (blocked) return blocked;
    }

    if (!isAvulso && resolvedCtId && !playerData.club) {
      const ctName = await fetchClubNameForCt(resolvedCtId);
      if (ctName) playerData.club = ctName;
    }

    const player = await createPlayer({
      ...playerData,
      cpf: cpf ?? null,
      myClub: shouldLink && (!!resolvedCtId || isAvulsoCoach),
      isAvulso: Boolean(isAvulso),
      ctId: resolvedCtId,
      createdByUserId: playerData.createdByUserId ?? userId,
      actorProfile: creatingProfile,
    });

    return NextResponse.json({ data: player }, { status: 201 });
  } catch (error) {
    logger.error('[PLAYERS POST]', error);
    return reportApiError(error);
  }
}
