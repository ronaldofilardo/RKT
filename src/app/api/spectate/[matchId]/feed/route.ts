import { NextRequest, NextResponse } from 'next/server';
import { canWatchMatch, isDirectlyInvolvedInMatch } from '@/core/access';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor } from '@/services/accessService';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import { hasActiveSpectatorConcession, isGuestSpectatorAuthorized } from '@/services/spectator-concession.service';
import { getSpectatorFeed } from '@/services/spectator-feed.service';
import { resolveMatchAccess } from './feed-access.logic';
import { createFeedTimer } from './feed-timing.logic';

function respondFeed(
  feed: Record<string, unknown>,
  timer: ReturnType<typeof createFeedTimer>,
  matchId: string,
  cacheControl: string,
  etag?: string,
) {
  timer.logIfSlow(matchId);
  const headers: Record<string, string> = {
    'Cache-Control': cacheControl,
    'Server-Timing': timer.headerValue(),
  };
  if (etag) headers.ETag = etag;
  return NextResponse.json(feed, { headers });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const clientRev = request.nextUrl.searchParams.get('rev') || undefined;
  const timer = createFeedTimer();

  const guestToken = request.cookies.get(`rkt_spectator_${matchId}`)?.value || request.nextUrl.searchParams.get('token');
  if (guestToken) {
    const isGuestAuthorized = await timer.measure('auth', () => isGuestSpectatorAuthorized(matchId, guestToken));
    if (isGuestAuthorized) {
      const feed = await getSpectatorFeed({
        matchId, clientRev, isViewerDirectlyInvolved: false, onMeasure: timer.measure,
      });
      if (!feed.ok) return NextResponse.json({ error: feed.error }, { status: feed.status });
      return respondFeed(feed, timer, matchId, 'private, no-store, no-cache, must-revalidate', `"${feed.rev}"`);
    }
  }

  const user = await timer.measure('auth', () => getAccessUserFromRequest(request));
  if (!user) return NextResponse.json({ error: 'FORBIDDEN', message: 'Acesso não autorizado' }, { status: 403 });

  const [matchAccess, actor, isSpectatorGranted] = await timer.measure('auth', () =>
    Promise.all([
      resolveMatchAccess(matchId),
      getActor(user.id, user.contextId, undefined, user.activeArea),
      hasActiveSpectatorConcession(matchId, user.id),
    ]),
  );
  if (!matchAccess) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });

  const isParticipantGuardian = Boolean(actor?.guardianOfPlayerIds?.some((id) => matchAccess.participantPlayerIds.includes(id)));
  const allowGuardianLive = isParticipantGuardian
    ? await timer.measure('auth', () =>
        resolveUserBillingState({
          userId: user.id, role: user.role, activeContextId: user.contextId ?? null,
          activeArea: 'RESPONSAVEL', canOperate: true,
          memberships: (actor?.memberships ?? []).map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status })),
          createdAt: new Date(), userBillingExempt: false,
        }).then((b) => b.status === 'ACTIVE' || b.status === 'FREE_TRIAL' || b.status === 'LAST_FREE' || b.status === 'EXEMPT'),
      )
    : false;
  const allowParticipantClubGestor = matchAccess.visibility !== 'PRIVATE';
  const authorized = actor && canWatchMatch(actor, matchAccess, isSpectatorGranted, allowGuardianLive, allowParticipantClubGestor);
  if (!authorized) return NextResponse.json({ error: 'FORBIDDEN', message: 'Você não tem permissão para acompanhar esta partida' }, { status: 403 });

  const isExternalGestorOnly = Boolean(
    actor && !canWatchMatch(actor, matchAccess, isSpectatorGranted, allowGuardianLive, false),
  );
  const isDirectlyInvolved = actor && !isExternalGestorOnly ? isDirectlyInvolvedInMatch(actor, matchAccess) : false;
  const feed = await getSpectatorFeed({
    matchId, clientRev, isViewerDirectlyInvolved: isDirectlyInvolved, onMeasure: timer.measure,
  });
  if (!feed.ok) return NextResponse.json({ error: feed.error }, { status: feed.status });
  return respondFeed(feed, timer, matchId, 'no-store, no-cache, must-revalidate');
}
