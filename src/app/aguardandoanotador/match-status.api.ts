export async function fetchMatchStatus(
  matchId: string,
): Promise<{ openForAnnotation?: boolean; state?: string }> {
  const res = await fetch(`/api/matches/${encodeURIComponent(matchId)}/status`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Falha ao verificar status');
  const json = await res.json();
  return (json?.data ?? json) as { openForAnnotation?: boolean; state?: string };
}
