import type { ClubOption } from './club-request-item';

export interface ClubTargetsResponse {
  isMinor: boolean;
  activeLink: ClubOption | null;
  hasPending: boolean;
  items: ClubOption[];
}

export async function fetchClubRequestTargets(query: string): Promise<ClubTargetsResponse> {
  const res = await fetch(`/api/atletas/me/club-requests?q=${encodeURIComponent(query)}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Falha ao carregar clubes e treinadores.');
  const data = await res.json();
  return {
    isMinor: Boolean(data.isMinor),
    activeLink: data.activeLink ?? null,
    hasPending: Boolean(data.hasPending),
    items: [
      ...(Array.isArray(data.items) ? data.items : []),
      ...(Array.isArray(data.coaches) ? data.coaches : []),
    ],
  };
}

export async function submitClubRequest(
  targetId: string,
  kind: 'CT' | 'COACH',
): Promise<{ ok: boolean; message: string }> {
  const payload =
    kind === 'COACH' ? { kind: 'COACH', coachUserId: targetId } : { kind: 'CT', ctId: targetId };
  const res = await fetch('/api/atletas/me/club-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok,
    message: res.ok ? 'Solicitação enviada com sucesso.' : (data.message ?? 'Erro ao solicitar vínculo.'),
  };
}
