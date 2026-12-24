import type { SuporteData, ExternosData, PendingPasswordResetItem } from './types';
import { fetchClubs, fetchMemberships, fetchUsers } from './data-logic';

async function apiFetchExternos(): Promise<ExternosData | null> {
  const res = await fetch('/api/suporte/externos');
  if (!res.ok) throw new Error('Falha ao carregar usuários externos');
  return res.json();
}

async function apiFetchPasswordResets(): Promise<PendingPasswordResetItem[]> {
  const res = await fetch('/api/support/password-resets');
  if (!res.ok) throw new Error('Falha ao carregar redefinições de senha');
  const data = await res.json();
  return Array.isArray(data.items) ? data.items : [];
}

export async function loadSuporteData(): Promise<SuporteData> {
  const [clubs, users, memberships, externos, passwordResets] = await Promise.all([
    fetchClubs(),
    fetchUsers(),
    fetchMemberships(),
    apiFetchExternos(),
    apiFetchPasswordResets(),
  ]);
  return { clubs, users, memberships, externos, passwordResets };
}
