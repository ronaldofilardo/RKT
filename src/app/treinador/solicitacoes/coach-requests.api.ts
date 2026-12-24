import type { CoachPendingRequest } from './coach-request-card';

export async function fetchCoachPendingRequests(): Promise<{
  ok: boolean;
  items: CoachPendingRequest[];
  message?: string;
}> {
  const res = await fetch('/api/coach/requests', { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok,
    items: Array.isArray(data.items) ? data.items : [],
    message: res.ok ? undefined : (data.message ?? 'Não foi possível carregar solicitações.'),
  };
}

export async function decideCoachRequest(
  id: string,
  decision: 'ACCEPT' | 'REJECT',
): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`/api/coach/requests/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) {
    return {
      ok: true,
      message: decision === 'ACCEPT' ? 'Vínculo aceito com sucesso.' : 'Solicitação recusada.',
    };
  }
  return { ok: false, message: data.message ?? 'Erro ao processar solicitação.' };
}
