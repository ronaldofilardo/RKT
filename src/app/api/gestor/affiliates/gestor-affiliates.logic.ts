import { prisma } from '@/lib/prisma';
import type { AffiliateAthleteItem } from '@/app/gestor/affiliates.types';

const AFFILIATE_SELECT = {
  id: true, name: true, nickname: true, club: true, city: true, state: true,
  gender: true, age: true, birthDate: true, dominance: true, backhand: true, rankings: true,
  playerCts: { where: { status: 'ACTIVE' }, select: { ct: { select: { name: true, address: true } } }, take: 1 },
  clubRef: { select: { name: true, city: true } },
  coachAthleteLinks: { where: { status: 'ACTIVE' }, select: { coach: { select: { name: true } } }, take: 1 },
} as const;

function buildAffiliateWhere(searchQuery?: string) {
  const now = new Date();
  const adultCutoff = new Date(Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate()));
  const filters: Record<string, unknown>[] = [
    { poolVisible: true },
    { mergedIntoId: null },
    { OR: [{ birthDate: null }, { birthDate: { lte: adultCutoff } }] },
    { OR: [{ age: null }, { age: { gte: 18 } }] },
  ];
  const q = searchQuery?.trim();
  if (q) {
    filters.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' as const } },
        { nickname: { contains: q, mode: 'insensitive' as const } },
        { club: { contains: q, mode: 'insensitive' as const } },
      ],
    });
  }
  return { AND: filters };
}

function firstNonEmpty(...values: Array<unknown>): string | null {
  for (const v of values) {
    if (typeof v === 'string' && v.length > 0) return v;
  }
  return null;
}

function mapAffiliateRow(p: any): AffiliateAthleteItem {
  const activeCt = p.playerCts[0]?.ct;
  const ctAddr = (activeCt?.address || {}) as Record<string, unknown>;
  return {
    id: p.id, name: p.name, nickname: p.nickname ?? null,
    clubName: firstNonEmpty(activeCt?.name, p.clubRef?.name, p.club),
    coachName: p.coachAthleteLinks[0]?.coach?.name ?? null,
    dominance: p.dominance ?? null, backhand: p.backhand ?? null,
    gender: p.gender ?? null, age: p.age ?? null,
    rankings: (p.rankings as Record<string, any>) ?? null,
    city: firstNonEmpty(p.city, ctAddr.cidade, ctAddr.city, p.clubRef?.city),
    state: firstNonEmpty(p.state, ctAddr.estado, ctAddr.state, ctAddr.uf),
  };
}

export async function fetchAffiliateAthletes(searchQuery?: string): Promise<AffiliateAthleteItem[]> {
  const players = await prisma.player.findMany({ where: buildAffiliateWhere(searchQuery), select: AFFILIATE_SELECT, orderBy: { name: 'asc' } });
  return players.map(mapAffiliateRow);
}

export async function fetchAffiliateAthletesPage(searchQuery?: string, limit = 50, offset = 0) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safeOffset = Math.max(offset, 0);
  const players = await prisma.player.findMany({
    where: buildAffiliateWhere(searchQuery), select: AFFILIATE_SELECT, orderBy: { name: 'asc' },
    skip: safeOffset, take: safeLimit + 1,
  });
  const hasMore = players.length > safeLimit;
  return { items: players.slice(0, safeLimit).map(mapAffiliateRow), hasMore, nextOffset: hasMore ? safeOffset + safeLimit : null };
}
