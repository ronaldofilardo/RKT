export interface UpdateDependentPayload {
  name?: string;
  nickname?: string | null;
}

export interface UpdateDependentResponse {
  ok?: boolean;
  error?: string;
  message?: string;
  data?: { playerId: string; name: string; nickname: string | null };
}

/** Envia atualização cadastral permitida (nome e apelido) de um dependente menor. */
export async function requestDependentUpdate(
  playerId: string,
  payload: UpdateDependentPayload,
): Promise<{ status: number; body: UpdateDependentResponse }> {
  const res = await fetch(`/api/guardians/me/dependents/${playerId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as UpdateDependentResponse;
  return { status: res.status, body };
}
