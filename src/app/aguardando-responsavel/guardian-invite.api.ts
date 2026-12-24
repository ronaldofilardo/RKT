export async function generateMinorGuardianInvite(): Promise<string> {
  const res = await fetch('/api/minors/me/guardian-invite', { method: 'POST' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao gerar convite.');
  return String(data.token);
}
