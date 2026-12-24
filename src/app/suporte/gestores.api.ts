export async function createSupportPasswordReset(
  userId: string,
): Promise<{ token: string; expiresAt?: string }> {
  const res = await fetch('/api/support/password-resets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Erro ao gerar link');
  return { token: data.token, expiresAt: data.expiresAt };
}

export async function revokeUserSessions(userId: string): Promise<void> {
  const res = await fetch(`/api/users/${encodeURIComponent(userId)}/revoke-sessions`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Falha ao revogar sessões');
}
