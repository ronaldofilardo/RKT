export async function resolveTemplateMatchForAnnotation(
  matchId: string,
): Promise<{ ok: true; matchId: string; state?: string } | { ok: false; message: string }> {
  const res = await fetch(`/api/matches/${encodeURIComponent(matchId)}/annotate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'resolve' }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    matchId?: string;
    state?: string;
    message?: string;
    details?: { matchId?: string } | null;
  };
  const targetId = json.matchId ?? json.details?.matchId;
  if (!res.ok || !targetId) {
    return { ok: false, message: json.message ?? 'Não foi possível iniciar a anotação.' };
  }
  return { ok: true, matchId: targetId, state: json.state };
}
