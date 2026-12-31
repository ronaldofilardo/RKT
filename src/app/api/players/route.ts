import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { listPlayers } from '@/services/playerService';
import { listCreatorAvulsos } from '@/services/player-avulsos-query.logic';
import { resolveFamilyPlayerIdsForUser } from '@/services/family-group.logic';
import { createPlayerFromPost } from './players-post.logic';
import { resolvePlayersListScope } from './players-get-scope.logic';

function parseLimit(rawLimit: string | null): number | undefined {
  return rawLimit ? Math.min(Math.max(parseInt(rawLimit, 10) || 20, 1), 100) : undefined;
}

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'athlete:search', null, async ({ actor, user }) => {
    try {
      const searchParams = request.nextUrl.searchParams;
      const cursor = searchParams.get('cursor') ?? undefined;
      const limit = parseLimit(searchParams.get('limit'));

      if (searchParams.get('scope') === 'avulsos') {
        const players = await listCreatorAvulsos({
          userId: user.id,
          athletePlayerId: actor.athletePlayerId,
          includeSelf: searchParams.get('includeSelf') === 'true',
          q: searchParams.get('q'),
          cursor,
          limit: limit ?? 50,
        });
        const nextCursor = limit && players.length === limit ? players[players.length - 1].id : null;
        return NextResponse.json({ data: { players, nextCursor } }, { status: 200 });
      }

      const familyPlayerIds = await resolveFamilyPlayerIdsForUser({
        userId: user.id,
        athletePlayerId: actor.athletePlayerId,
        activeArea: user.activeArea,
        contextId: user.contextId,
      });

      const scope = resolvePlayersListScope({
        user,
        actor,
        requestedUserId: searchParams.get('userId') ?? undefined,
        familyPlayerIds,
      });

      const players = scope.isClubCoach
        ? await listPlayers(cursor, limit, scope.scopedUserId, undefined, scope.activeClubId)
        : scope.followedIds !== undefined
          ? await listPlayers(cursor, limit, scope.scopedUserId, scope.followedIds)
          : await listPlayers(cursor, limit, scope.scopedUserId);
      const nextCursor = limit && players.length === limit ? players[players.length - 1].id : null;
      return NextResponse.json({ data: { players, nextCursor } }, { status: 200 });
    } catch {
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}

export async function POST(request: NextRequest) {
  return withAccessHandler(request, 'athlete:create', null, async ({ user }) => {
    const body = await request.json().catch(() => null);
    return createPlayerFromPost(body, user.id);
  });
}
