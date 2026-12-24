export async function openPoolMatchForAnnotation(
  templateId: string,
  fallbackMessage: string,
): Promise<{ ok: true; matchId: string } | { ok: false; message: string }> {
  const res = await fetch(`/api/matches/pool/${encodeURIComponent(templateId)}/annotate`, {
    method: 'POST',
  });
  if (res.status === 201 || res.status === 200) {
    const json = (await res.json()) as { matchId?: string };
    if (json.matchId) return { ok: true, matchId: json.matchId };
  }
  if (res.status === 409) {
    const json = (await res.json()) as { details?: { matchId?: string } | null };
    if (json.details?.matchId) return { ok: true, matchId: json.details.matchId };
  }
  const json = (await res.json().catch(() => ({}))) as { message?: string };
  return { ok: false, message: json.message || fallbackMessage };
}
