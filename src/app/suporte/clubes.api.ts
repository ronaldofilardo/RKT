export interface ClubAthleteGuardianItem {
  guardianId: string;
  name: string;
  email: string;
  relation: string | null;
}

export interface ClubAthleteNameItem {
  id: string;
  name: string;
  guardians?: ClubAthleteGuardianItem[];
}

export interface ClubGuardianGroup {
  guardianId: string;
  name: string;
  email: string;
  minors: Array<{ playerId: string; name: string; relation: string | null }>;
}

interface RawGuardianLink {
  guardianUserId?: string;
  relation?: string | null;
  guardian?: { id?: string; name?: string | null; email?: string | null } | null;
}

interface RawCtAthleteItem {
  playerId: string;
  status?: string;
  player?: { name?: string | null; guardianLinks?: RawGuardianLink[] | null } | null;
}

export async function fetchClubAthleteNames(ctId: string): Promise<ClubAthleteNameItem[]> {
  const res = await fetch(`/api/cts/${ctId}/athletes`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar atletas da academia');
  const data = await res.json();
  const items: RawCtAthleteItem[] = Array.isArray(data?.items) ? data.items : [];
  return items
    .filter((item) => !item.status || item.status === 'ACTIVE')
    .map((item) => ({
      id: item.playerId,
      name: item.player?.name?.trim() || 'Sem nome',
      guardians: (item.player?.guardianLinks ?? []).map((gl) => ({
        guardianId: gl.guardian?.id ?? gl.guardianUserId ?? '',
        name: gl.guardian?.name?.trim() || 'Responsável',
        email: gl.guardian?.email?.trim() || '',
        relation: gl.relation ?? null,
      })).filter((g) => Boolean(g.guardianId)),
    }));
}

export function groupClubGuardians(items: ClubAthleteNameItem[]): ClubGuardianGroup[] {
  const byGuardian = new Map<string, ClubGuardianGroup>();
  for (const athlete of items) {
    for (const g of athlete.guardians ?? []) {
      const existing = byGuardian.get(g.guardianId) ?? {
        guardianId: g.guardianId, name: g.name, email: g.email, minors: [],
      };
      existing.minors.push({ playerId: athlete.id, name: athlete.name, relation: g.relation });
      byGuardian.set(g.guardianId, existing);
    }
  }
  return Array.from(byGuardian.values()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
