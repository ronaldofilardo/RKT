import { NextRequest, NextResponse } from 'next/server';
import { canWatchMatch, isDirectlyInvolvedInMatch, type MatchAccess } from '@/core/access';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor } from '@/services/accessService';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import { hasActiveSpectatorConcession, isGuestSpectatorAuthorized } from '@/services/spectator-concession.service';
import { getSpectatorFeed } from '@/services/spectator-feed.service';

async function resolveMatchAccess(matchId: string): Promise<MatchAccess | null> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      createdByUserId: true, ctId: true, player1Id: true, player2Id: true,
      player1PartnerId: true, player2PartnerId: true,
      isTemplate: true, isOfficialClubAnnotation: true,
      annotationSessions: { where: { isActive: true }, select: { annotatorUserId: true } },
      player1: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player2: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player1Partner: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player2Partner: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
    },
  });
  if (!match) return null;

  const participantPlayerIds = [match.player1Id, match.player2Id, match.player1PartnerId, match.player2PartnerId].filter(
    (id): id is string => Boolean(id)
  );

  return {
    createdByUserId: match.createdByUserId, ctId: match.ctId,
    isTemplate: Boolean(match.isTemplate),
    isOfficialClubAnnotation: Boolean(match.isOfficialClubAnnotation),
    annotatorUserIds: match.annotationSessions.map((s) => s.annotatorUserId),
    participantPlayerIds,
    participantCtIds: [match.player1, match.player2, match.player1Partner, match.player2Partner].flatMap(
      (p) => p?.playerCts?.map(({ ctId }) => ctId) ?? []
    ),
  };
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const clientRev = request.nextUrl.searchParams.get('rev') || undefined;

  const guestToken = request.cookies.get(`rkt_spectator_${matchId}`)?.value || request.nextUrl.searchParams.get('token');
  if (guestToken) {
    const isGuestAuthorized = await isGuestSpectatorAuthorized(matchId, guestToken);
    if (isGuestAuthorized) {
      const feed = await getSpectatorFeed({
        matchId, clientRev, broadcastConsentPlayerIds: [], isViewerDirectlyInvolved: false,
      });
      if (!feed.ok) return NextResponse.json({ error: feed.error }, { status: feed.status });
      return NextResponse.json(feed, {
        headers: {
          'Cache-Control': 'private, no-store, no-cache, must-revalidate',
          ETag: `"${feed.rev}"`,
        },
      });
    }
  }

  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'FORBIDDEN', message: 'Acesso não autorizado' }, { status: 403 });

  const matchAccess = await resolveMatchAccess(matchId);
  if (!matchAccess) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });

  const actor = await getActor(user.id);
  const isSpectatorGranted = await hasActiveSpectatorConcession(matchId, user.id);
  const isParticipantGuardian = Boolean(actor?.guardianOfPlayerIds?.some((id) => matchAccess.participantPlayerIds.includes(id)));
  const allowGuardianLive = isParticipantGuardian
    ? await resolveUserBillingState({
        userId: user.id, role: user.role, activeContextId: user.contextId ?? null,
        activeArea: 'RESPONSAVEL', canOperate: true,
        memberships: (actor?.memberships ?? []).map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status })), createdAt: new Date(), userBillingExempt: false,
      }).then((b) => b.status === 'ACTIVE' || b.status === 'FREE_TRIAL' || b.status === 'LAST_FREE' || b.status === 'EXEMPT')
    : false;
  const authorized = actor && canWatchMatch(actor, matchAccess, isSpectatorGranted, allowGuardianLive);
  if (!authorized) return NextResponse.json({ error: 'FORBIDDEN', message: 'Você não tem permissão para acompanhar esta partida' }, { status: 403 });

  const broadcastConsents = prisma.consentRecord
    ? await prisma.consentRecord.findMany({
        where: { playerId: { in: [...matchAccess.participantPlayerIds] as string[] }, purpose: 'BROADCAST', revokedAt: null },
        select: { playerId: true },
      })
    : [];
  const broadcastConsentPlayerIds = broadcastConsents.map((c) => c.playerId);

  const isDirectlyInvolved = actor ? isDirectlyInvolvedInMatch(actor, matchAccess) : false;
  const feed = await getSpectatorFeed({
    matchId, clientRev,
    broadcastConsentPlayerIds: isDirectlyInvolved ? [...broadcastConsentPlayerIds] : [],
    isViewerDirectlyInvolved: isDirectlyInvolved,
  });
  if (!feed.ok) return NextResponse.json({ error: feed.error }, { status: feed.status });
  return NextResponse.json(feed, { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } });
}
