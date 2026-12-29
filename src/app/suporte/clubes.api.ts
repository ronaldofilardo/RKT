export interface ClubAthleteNameItem {
  id: string;
  name: string;
}

interface RawCtAthleteItem {
  playerId: string;
  status?: string;
  player?: { name?: string | null } | null;
}

export async function fetchClubAthleteNames(ctId: string): Promise<ClubAthleteNameItem[]> {
  const res = await fetch(`/api/cts/${ctId}/athletes`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar atletas da academia');
  const data = await res.json();
  const items: RawCtAthleteItem[] = Array.isArray(data?.items) ? data.items : [];
  return items
    .filter((item) => !item.status || item.status === 'ACTIVE')
    .map((item) => ({ id: item.playerId, name: item.player?.name?.trim() || 'Sem nome' }));
}
