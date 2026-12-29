export interface PendingAvulsoClaim {
  id: string;
  playerId: string;
  playerName: string;
  createdByName: string | null;
  matchesCount: number;
}

export interface PoolLinkCandidate {
  id: string;
  name: string;
  club?: string | null;
}

export async function fetchPendingAvulsoClaims(): Promise<PendingAvulsoClaim[]> {
  const res = await fetch('/api/athlete-claims/pending', { credentials: 'include' });
  if (!res.ok) return [];
  const data = await res.json().catch(() => null);
  return Array.isArray(data?.claims) ? data.claims : [];
}

export async function respondAvulsoClaim(
  claimId: string,
  status: 'APPROVED' | 'REJECTED',
): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch(`/api/athlete-claims/${encodeURIComponent(claimId)}/respond`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, message: data?.message };
}

export async function searchPoolCandidates(query: string): Promise<PoolLinkCandidate[]> {
  const res = await fetch(`/api/players/pool?q=${encodeURIComponent(query)}&limit=6`, {
    credentials: 'include',
  });
  if (!res.ok) return [];
  const data = await res.json().catch(() => null);
  const players = data?.data?.players ?? data?.players;
  return Array.isArray(players) ? players : [];
}

export async function requestAvulsoPoolLink(
  avulsoPlayerId: string,
  targetPlayerId: string,
): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch('/api/athlete-claims/link-pool', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ avulsoPlayerId, targetPlayerId }),
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, message: data?.message };
}
