import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { listPlayers } from '@/services/playerService';
import { createPlayerFromPost } from './players-post.logic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'athlete:search', null, async ({ actor, user }) => {
    try {
      const searchParams = request.nextUrl.searchParams;
      const userId = searchParams.get('userId') ?? undefined;
      const cursor = searchParams.get('cursor') ?? undefined;
      const rawLimit = searchParams.get('limit');
      const limit = rawLimit ? Math.min(Math.max(parseInt(rawLimit, 10) || 20, 1), 100) : undefined;

      const isPlatformStaff = user.role === 'ADMIN' || actor.memberships.some(
        (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
      );
      const scopedUserId = isPlatformStaff ? userId : user.id;

      const isSelfSearch = Boolean(scopedUserId && scopedUserId === user.id);
      const isCoachContext = Boolean(user.contextId || user.activeArea);
      const isParticularCtx = user.contextId === 'PARTICULAR' || user.activeArea === 'TREINADOR_AVULSO';
      const activeClubId = !isParticularCtx && user.contextId && user.activeArea !== 'ATLETA'
        ? user.contextId
        : null;
      const isClubCoach = Boolean(
        activeClubId && actor.memberships.some(
          (m) => (m.kind === 'TREINADOR' || m.kind === 'GESTOR') && m.status === 'ACTIVE' && m.ctId === activeClubId,
        ),
      );
      const isCoachOnly = actor.memberships.some((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE')
        && !actor.memberships.some((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')
        && user.role !== 'ADMIN';
      const followedIds = !isClubCoach && isCoachContext && (isSelfSearch || isCoachOnly)
        ? actor.followedPlayerIds
        : undefined;

      const players = isClubCoach
        ? await listPlayers(cursor, limit, scopedUserId, undefined, activeClubId)
        : followedIds !== undefined
          ? await listPlayers(cursor, limit, scopedUserId, followedIds)
          : await listPlayers(cursor, limit, scopedUserId);
      const nextCursor = limit && players.length === limit ? players[players.length - 1].id : null;
      return NextResponse.json({ data: { players, nextCursor } }, { status: 200 });
    } catch (error) {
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
