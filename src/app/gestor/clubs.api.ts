import type { Club } from './clubs-table';

export async function fetchGestorClubs(): Promise<Club[]> {
  const res = await fetch('/api/gestor/clubs');
  if (!res.ok) throw new Error('Falha ao carregar clubes');
  const data = await res.json();
  return Array.isArray(data.items) ? data.items : [];
}

export async function updateGestorClubStatus(
  clubId: string,
  status: 'ACTIVE' | 'SUSPENDED',
): Promise<void> {
  const res = await fetch(`/api/gestor/clubs/${encodeURIComponent(clubId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Falha ao atualizar status');
}
