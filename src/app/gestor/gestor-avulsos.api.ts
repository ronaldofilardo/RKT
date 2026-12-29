import type { EditAthleteSavePayload } from '@/app/atletas/EditAthleteModal';

export interface GestorAvulsoItem {
  id: string;
  name: string;
  nickname?: string | null;
  club?: string | null;
  city?: string | null;
  state?: string | null;
  userId?: string | null;
  identityStatus?: string | null;
  birthDate?: string | null;
}

export async function fetchGestorAvulsos(): Promise<GestorAvulsoItem[]> {
  const res = await fetch('/api/players?scope=avulsos&limit=100', { credentials: 'include' });
  if (!res.ok) throw new Error('Erro ao carregar atletas avulsos');
  const data = await res.json().catch(() => null);
  const rows = data?.data?.players ?? data?.players;
  return Array.isArray(rows) ? rows : [];
}

export async function updateGestorAvulso(id: string, payload: EditAthleteSavePayload): Promise<void> {
  const res = await fetch(`/api/players/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? 'Erro ao salvar atleta avulso');
  }
}

export async function deleteGestorAvulso(id: string): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch(`/api/players/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, message: data?.message };
}
