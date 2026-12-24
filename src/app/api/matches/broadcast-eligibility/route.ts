import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { flexibleIdValidator } from '@/schemas/common';
import { isAvulsoPlayer, resolveBlockedMinorPlayerIds } from '@/services/spectator-share-minor-gate.logic';

const PlayerIdsSchema = z.array(flexibleIdValidator).max(4);

/**
 * GET /api/matches/broadcast-eligibility?playerIds=id1,id2,...
 * Retorna apenas os IDs (dentre os visíveis ao usuário) de atletas menores
 * ou sem data de nascimento que NÃO possuem consentimento BROADCAST ativo.
 * Não expõe birthDate, CPF ou dados pessoais.
 */
export async function GET(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ actor, user }) => {
    const raw = request.nextUrl.searchParams.get('playerIds') ?? '';
    const candidateIds = Array.from(new Set(raw.split(',').map((s) => s.trim()).filter(Boolean)));
    if (candidateIds.length === 0) {
      return NextResponse.json({
        blockedPlayerIds: [],
        avulsoPlayerIds: [],
        hasBlockedMinors: false,
        hasAvulso: false,
      });
    }

    const parsed = PlayerIdsSchema.safeParse(candidateIds);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_PLAYER_IDS' }, { status: 400 });
    }

    const activeCtIds = actor.memberships
      .filter((m) => m.status === 'ACTIVE' && m.ctId)
      .map((m) => m.ctId as string);

    const players = await prisma.player.findMany({
      where: {
        id: { in: parsed.data },
        OR: [
          { userId: user.id },
          { createdByUserId: user.id },
          { guardianLinks: { some: { guardianUserId: user.id, status: 'ACTIVE', revokedAt: null } } },
          { coachAthleteLinks: { some: { coachUserId: user.id, status: 'ACTIVE' } } },
          ...(activeCtIds.length > 0 ? [{ playerCts: { some: { ctId: { in: activeCtIds }, status: 'ACTIVE' } } }] : []),
          { poolVisible: true },
        ],
      },
      select: { id: true, birthDate: true, identityStatus: true },
    });

    const avulsoPlayerIds = players.filter((p) => isAvulsoPlayer(p)).map((p) => p.id);
    const blockedPlayerIds = await resolveBlockedMinorPlayerIds(players, new Date(), 'CIRCLE');
    return NextResponse.json({
      blockedPlayerIds,
      avulsoPlayerIds,
      hasBlockedMinors: blockedPlayerIds.length > 0,
      hasAvulso: avulsoPlayerIds.length > 0,
    });
  });
}
