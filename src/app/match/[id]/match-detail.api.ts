import type { MatchDetail } from './match-detail.types';

export async function fetchMatchDetail(
  matchId: string,
): Promise<{ unauthorized: true } | { unauthorized: false; match: MatchDetail }> {
  const response = await fetch(`/api/matches/${encodeURIComponent(matchId)}`);
  if (response.status === 401) return { unauthorized: true };
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string; error?: string };
    throw new Error(body.message ?? body.error ?? 'Partida não encontrada');
  }
  return { unauthorized: false, match: (await response.json()) as MatchDetail };
}
