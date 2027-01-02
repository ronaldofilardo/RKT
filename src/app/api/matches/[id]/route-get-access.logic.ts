import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canReadMatch, type Actor, type MatchAccess } from '@/core/access';
import { assertCtWritable } from '@/services/ct-billing-guard';
import {
  resolveTemplateGetAccess,
  type LoadedMatchForGet,
} from './route-get-access-helpers.logic';

export type { LoadedMatchForGet } from './route-get-access-helpers.logic';

async function loadParticipantCtIds(
  match: LoadedMatchForGet,
  participantPlayerIds: string[],
  isOfficialDerived: boolean,
): Promise<string[]> {
  if (!prisma.playerCT?.findMany || (!match.ctId && !isOfficialDerived)) return [];
  const where = match.ctId
    ? { playerId: { in: participantPlayerIds }, status: 'ACTIVE' as const, ctId: match.ctId }
    : { playerId: { in: participantPlayerIds }, status: 'ACTIVE' as const };
  const raw = await prisma.playerCT.findMany({ where, select: { ctId: true } });
  const playerCts = Array.isArray(raw) ? raw : [];
  return [...new Set(playerCts.map((pc) => pc.ctId))];
}

function buildMatchAccess(
  match: LoadedMatchForGet,
  participantPlayerIds: string[],
  participantCtIds: string[],
): MatchAccess {
  return {
    createdByUserId: match.createdByUserId ?? undefined,
    ctId: match.ctId ?? undefined,
    isTemplate: false,
    isOfficialClubAnnotation: Boolean(match.isOfficialClubAnnotation),
    annotatorUserIds: (match.annotationSessions ?? []).map((s) => s.annotatorUserId),
    participantPlayerIds,
    participantCtIds,
  };
}

export async function resolveGetMatchAccess(
  actor: Actor,
  match: LoadedMatchForGet,
): Promise<{ ok: true; isTemplate: boolean; myAnnotationId?: string | null } | { ok: false; response: NextResponse }> {
  const participantPlayerIds = [
    match.player1Id,
    match.player2Id,
    match.player1PartnerId,
    match.player2PartnerId,
  ].filter(Boolean) as string[];

  if (match.isTemplate || match.isPublicTemplate) {
    return resolveTemplateGetAccess(actor, match, participantPlayerIds);
  }

  const isOfficialDerived = Boolean(match.sourceMatchId && match.isOfficialClubAnnotation);
  const participantCtIds = await loadParticipantCtIds(match, participantPlayerIds, isOfficialDerived);
  const matchAccess = buildMatchAccess(match, participantPlayerIds, participantCtIds);
  const readOptions = isOfficialDerived ? { allowParticipantClubGestor: true } : undefined;

  if (!canReadMatch(actor, matchAccess, readOptions)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'FORBIDDEN', message: 'Você não tem acesso a esta partida' },
        { status: 403 },
      ),
    };
  }

  if (match.state && match.state !== 'FINISHED' && match.ctId) {
    const blocked = await assertCtWritable(
      match.ctId,
      'Esta partida está congelada. O clube está em modo consulta.',
    );
    if (blocked) return { ok: false, response: blocked };
  }

  return { ok: true, isTemplate: false };
}
