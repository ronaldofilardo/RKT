export async function switchSessionContext(
  contextId: string,
): Promise<{ ok: boolean; targetUrl?: string }> {
  const res = await fetch('/api/auth/context', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contextId }),
  });
  if (!res.ok) return { ok: false };
  const data = await res.json().catch(() => null);
  return { ok: true, targetUrl: typeof data?.targetUrl === 'string' ? data.targetUrl : undefined };
}

export async function activateCoachParticularContext(): Promise<boolean> {
  const res = await fetch('/api/coach/particular', { method: 'POST' });
  return res.ok;
}
