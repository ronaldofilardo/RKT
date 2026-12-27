export async function activateGuardianInvite(
  token: string,
  payload: { password: string; accessMode: string; acceptTerms?: boolean },
): Promise<void> {
  const res = await fetch(`/api/guardians/invites/${encodeURIComponent(token)}/activate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Falha ao ativar conta.');
}

export async function acceptGuardianInvite(
  token: string,
  payload: {
    guardianName: string;
    guardianCpf: string;
    relationship: string;
    purposes: string[];
    declaration: true;
  },
): Promise<{ alreadyHasActiveAccount: boolean }> {
  const res = await fetch(`/api/guardians/invites/${encodeURIComponent(token)}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Falha ao confirmar autorização.');
  return { alreadyHasActiveAccount: Boolean(data.alreadyHasActiveAccount) };
}
