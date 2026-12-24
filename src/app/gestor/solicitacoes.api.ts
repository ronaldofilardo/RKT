export async function decideGestorRequest(
  id: string,
  decision: 'ACCEPT' | 'REJECT',
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = await fetch(`/api/gestor/requests/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision }),
  });
  if (res.ok) return { ok: true };
  const data = await res.json().catch(() => ({}));
  return { ok: false, message: data?.message || 'Erro ao processar solicitação.' };
}
