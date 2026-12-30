import { prisma } from '@/lib/prisma';

export async function listClubAndCoachTargets(userId: string, q: string) {
  const player = await prisma.player.findFirst({
    where: { userId },
    select: {
      id: true,
      birthDate: true,
      playerCts: { select: { ctId: true, status: true } },
      coachAthleteLinks: { select: { coachUserId: true, status: true } },
    },
  });

  const [clubs, coachMemberships] = await Promise.all([
    prisma.trainingCenter.findMany({
      where: { status: 'ACTIVE', ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}) },
      select: { id: true, name: true, address: true },
      orderBy: { name: 'asc' },
      take: 50,
    }),
    prisma.membership.findMany({
      where: {
        kind: 'TREINADOR', ctId: null, status: 'ACTIVE', userId: { not: userId },
        ...(q ? { user: { name: { contains: q, mode: 'insensitive' } } } : {}),
      },
      select: { user: { select: { id: true, name: true } } },
      take: 50,
    }),
  ]);

  const ctMap = new Map((player?.playerCts ?? []).map((l) => [l.ctId, l.status]));
  const coachMap = new Map((player?.coachAthleteLinks ?? []).map((l) => [l.coachUserId, l.status]));
  const items = clubs.map((c) => {
    const addr = (c.address && typeof c.address === 'object' ? c.address : null) as Record<string, unknown> | null;
    return {
      id: c.id, kind: 'CT' as const, name: c.name,
      city: typeof addr?.city === 'string' ? addr.city : null,
      state: typeof addr?.state === 'string' ? addr.state : null,
      linkStatus: ctMap.get(c.id) ?? null,
    };
  });
  const coaches = coachMemberships.map((m) => ({
    id: m.user.id, kind: 'COACH' as const, name: m.user.name,
    city: null, state: null, linkStatus: coachMap.get(m.user.id) ?? null,
  }));
  const activeLink = items.find((i) => i.linkStatus === 'ACTIVE') ?? coaches.find((c) => c.linkStatus === 'ACTIVE') ?? null;
  const hasPending =
    (player?.playerCts ?? []).some((l) => l.status === 'PENDING') ||
    (player?.coachAthleteLinks ?? []).some((l) => l.status === 'PENDING');
  return { player, items, coaches, activeLink, hasPending };
}

export async function hasAnyActiveLink(playerId: string): Promise<boolean> {
  const [activeCt, activeCoach] = await Promise.all([
    prisma.playerCT.findFirst({ where: { playerId, status: 'ACTIVE' }, select: { id: true } }),
    prisma.coachAthleteLink.findFirst({ where: { playerId, status: 'ACTIVE' }, select: { id: true } }),
  ]);
  return Boolean(activeCt || activeCoach);
}

export async function hasAnyPendingLink(playerId: string): Promise<boolean> {
  const [pendingCt, pendingCoach] = await Promise.all([
    prisma.playerCT.findFirst({ where: { playerId, status: 'PENDING' }, select: { id: true } }),
    prisma.coachAthleteLink.findFirst({ where: { playerId, status: 'PENDING' }, select: { id: true } }),
  ]);
  return Boolean(pendingCt || pendingCoach);
}

export async function createCoachLinkRequest(coachUserId: string, playerId: string, now: Date) {
  const coach = await prisma.membership.findFirst({
    where: { userId: coachUserId, kind: 'TREINADOR', ctId: null, status: 'ACTIVE' },
    select: { userId: true },
  });
  if (!coach) return { error: 'NOT_FOUND' as const, message: 'Treinador particular não encontrado.', status: 404 as const };

  const existing = await prisma.coachAthleteLink.findUnique({
    where: { coachUserId_playerId: { coachUserId, playerId } },
    select: { status: true },
  });
  if (existing?.status === 'ACTIVE') return { error: 'CONFLICT' as const, message: 'Você já está vinculado a este treinador.', status: 409 as const };
  if (existing?.status === 'PENDING') return { error: 'CONFLICT' as const, message: 'Solicitação já enviada e aguardando aprovação.', status: 409 as const };

  await prisma.coachAthleteLink.upsert({
    where: { coachUserId_playerId: { coachUserId, playerId } },
    create: { coachUserId, playerId, status: 'PENDING', initiatedBy: 'ATHLETE', requestedAt: now },
    update: { status: 'PENDING', initiatedBy: 'ATHLETE', requestedAt: now, respondedAt: null, endedAt: null },
  });
  return null;
}
