import { fetchAuthMe } from '@/lib/auth-me-client';

export type CtOption = { id: string; name: string };

interface MeContextJson {
  memberships?: Array<{ kind: string; ctId: string | null; status: string }>;
  athlete?: { ctIds?: string[] } | null;
  coach?: { ctIds?: string[] };
}

/** Monta as CTs disponíveis do ator a partir do payload de /api/auth/me já carregado. */
export function buildAvailableCts(json: MeContextJson | null): CtOption[] {
  const cts = new Map<string, string>();
  json?.memberships?.forEach((m) => {
    if (m.kind === 'GESTOR' || m.kind === 'TREINADOR') {
      if (m.ctId) cts.set(m.ctId, m.ctId);
    }
  });
  json?.athlete?.ctIds?.forEach((id) => { if (id) cts.set(id, id); });
  json?.coach?.ctIds?.forEach((id) => { if (id) cts.set(id, id); });
  return Array.from(cts.keys()).map((id) => ({ id, name: id }));
}

/** Carrega os CTs disponíveis do ator (memberships + athleteCtIds + coachCtIds) a partir de /api/auth/me. */
export async function loadAvailableCts(): Promise<CtOption[]> {
  const json = await fetchAuthMe();
  return buildAvailableCts(json);
}
