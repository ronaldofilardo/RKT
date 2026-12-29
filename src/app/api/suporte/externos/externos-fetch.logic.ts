import { prisma } from '@/lib/prisma';
import type { PlayerExternal } from './externos-query.logic';

// Atletas sem conta no sistema (sem userId vinculado) e sem vínculo ativo com academia
export async function fetchExternalPlayers(): Promise<PlayerExternal[]> {
  const players = await prisma.player.findMany({
    where: {
      mergedIntoId: null,
      playerCts: { none: { status: 'ACTIVE' } },
      OR: [{ userId: null }, { userId: '' }],
    },
    select: {
      id: true,
      name: true,
      club: true,
      city: true,
      state: true,
      gender: true,
      age: true,
      rankings: true,
      createdAt: true,
      createdByUserId: true,
      createdByUser: {
        select: {
          name: true,
          email: true,
          club: true,
          memberships: {
            where: { status: 'ACTIVE' },
            select: {
              kind: true,
              ct: { select: { id: true, name: true } },
            },
          },
        },
      },
      playerCts: {
        where: { status: 'ACTIVE' },
        select: {
          ct: { select: { id: true, name: true } },
        },
      },
      clubRef: {
        select: { id: true, name: true },
      },
    } as any,
    orderBy: { name: 'asc' },
    take: 200,
  }) as unknown as PlayerExternal[];
  return players;
}

// Buscar treinadores-centros cadastrados para cruzar status
export async function fetchCenterStatusByName(): Promise<Map<string, string>> {
  const registeredCenters = await prisma.trainingCenter.findMany({
    select: { name: true, status: true },
  }) as Array<{ name: string; status: string }>;
  const centerStatusByName = new Map<string, string>();
  for (const c of registeredCenters) {
    centerStatusByName.set(c.name, c.status);
  }
  return centerStatusByName;
}

// Para cidades/estados, buscar jogadores em lote por clube para preencher cidade/estado
export async function fetchClubsWithLocation(
  clubs: string[],
  centerStatusByName: Map<string, string>,
) {
  const locationByClub = new Map<string, { city: string | null; state: string | null }>();
  if (clubs.length > 0) {
    try {
      const samples = await prisma.player.findMany({
        where: {
          club: { in: clubs },
          OR: [{ userId: null }, { userId: '' }],
        },
        select: { club: true, city: true, state: true },
        distinct: ['club'],
      } as any) as Array<{ club: string | null; city: string | null; state: string | null }>;
      for (const sample of samples) {
        if (sample.club && !locationByClub.has(sample.club)) {
          locationByClub.set(sample.club, { city: sample.city ?? null, state: sample.state ?? null });
        }
      }
    } catch {
      // city/state podem não existir no cliente Prisma gerado ainda
    }
  }
  return clubs.map((club) => {
    const loc = locationByClub.get(club);
    const status = centerStatusByName.get(club) ?? null;
    return { club, city: loc?.city ?? '', state: loc?.state ?? '', status, inSystem: Boolean(status) };
  });
}
