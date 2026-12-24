export async function createGuardianDependent(payload: {
  minorName: string;
  minorBirthDate: string;
  minorCpf?: string;
  relationship: 'PAI' | 'MAE' | 'TUTOR_LEGAL';
  purposes: string[];
  declaration: boolean;
  termsVersion: string;
}): Promise<{ ok: true; playerId: string } | { ok: false; message: string }> {
  const res = await fetch('/api/guardians/me/dependents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, message: json.message || 'Não foi possível cadastrar o dependente.' };
  return { ok: true, playerId: String(json.playerId) };
}

export async function indicateStaffForDependent(payload: {
  playerId: string;
  indication: { kind: string; targetId: string };
}): Promise<{ ok: boolean; json: Record<string, unknown> }> {
  const res = await fetch('/api/guardians/me/indicate-staff', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, json };
}

export async function decideGuardianClubRequest(
  linkId: string,
  decision: 'ACCEPT' | 'REJECT',
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = await fetch(`/api/guardians/me/club-requests/${encodeURIComponent(linkId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, message: json.message || 'Não foi possível processar sua resposta.' };
  return { ok: true };
}

export async function provisionDependentAccount(
  playerId: string,
  email?: string,
): Promise<{ identifier: string; tempPassword: string; playerName: string }> {
  const res = await fetch(`/api/guardians/me/dependents/${encodeURIComponent(playerId)}/provision-account`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email || undefined }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao habilitar conta');
  return data as { identifier: string; tempPassword: string; playerName: string };
}
