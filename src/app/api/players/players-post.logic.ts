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
  resolvePlayerClubLink,
} from './players-post-preflight.logic';

function parseCreatePlayerPayload(body: unknown) {
  const parsed = CreatePlayerInputSchema.safeParse(body);
  if (parsed.success) return { ok: true as const, data: parsed.data };
  return {
    ok: false as const,
    response: NextResponse.json(
      { data: { error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Dados inválidos', details: parsed.error.issues } },
      { status: 400 },
    ),
  };
}

async function resolveClubWriteGuardAndName(isAvulso: boolean | undefined, ctId: string | null, club?: string | null) {
  if (isAvulso || !ctId) return { blocked: null as NextResponse | null, club };
  const blocked = await assertCtWritable(ctId);
  if (blocked) return { blocked, club };
  return { blocked: null, club: club || (await fetchClubNameForCt(ctId)) || undefined };
}

function buildCreatePlayerArgs(params: {
  playerData: Record<string, any>;
  cpf?: string | null;
  club?: string | null;
  shouldLink: boolean;
  isAvulso?: boolean;
  resolvedCtId: string | null;
  isAvulsoCoach: boolean;
  userId: string;
  actorProfile: ReturnType<typeof actorCreatingProfile>;
}) {
  const { playerData, cpf, club, shouldLink, isAvulso, resolvedCtId, isAvulsoCoach, userId, actorProfile } = params;
  return {
    ...playerData,
    club,
    cpf: cpf ?? null,
    myClub: shouldLink && (Boolean(resolvedCtId) || isAvulsoCoach),
    isAvulso: Boolean(isAvulso),
    ctId: resolvedCtId,
    createdByUserId: playerData.createdByUserId ?? userId,
    actorProfile,
  } as Parameters<typeof createPlayer>[0];
}

export async function createPlayerFromPost(body: unknown, userId: string): Promise<NextResponse> {
  try {
    const parsed = parseCreatePlayerPayload(body);
    if (!parsed.ok) return parsed.response;
    const { myClub, isAvulso, ctId, cpf, ...playerData } = parsed.data;

    const actor = await getActor(userId);
    if (!actor || !actor.isActive) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Conta inativa ou inexistente' }, { status: 403 });
    }
    const actorProfile = actorCreatingProfile(actor);
    if (actorProfile !== 'GESTOR' && isMinorPlayerInput({ ...playerData, isAvulso })) {
      return NextResponse.json({ error: 'FORBIDDEN', message: minorCreationForbiddenMessage(actorProfile) }, { status: 403 });
    }
    const cts = actorCtIds(actor);
    const isAvulsoCoach = actorProfile === 'TREINADOR' && cts.length === 0;
    const shouldLink = !isAvulso && Boolean(myClub || ctId);
    const link = resolvePlayerClubLink({ shouldLink, myClub, ctId, cts, isAvulsoCoach });
    if ('response' in link) return link.response;

    const ctCheck = await resolveClubWriteGuardAndName(isAvulso, link.resolvedCtId, playerData.club);
    if (ctCheck.blocked) return ctCheck.blocked;
    const player = await createPlayer(buildCreatePlayerArgs({
      playerData, cpf, club: ctCheck.club, shouldLink, isAvulso, resolvedCtId: link.resolvedCtId, isAvulsoCoach, userId, actorProfile,
    }));
    return NextResponse.json({ data: player }, { status: 201 });
  } catch (error) {
    logger.error('[PLAYERS POST]', error);
    return reportApiError(error);
  }
}
