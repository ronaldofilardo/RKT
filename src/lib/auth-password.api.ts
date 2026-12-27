export async function requestPasswordRecovery(
  identifier: string,
  contact?: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = await fetch('/api/auth/forgot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, contact: contact || undefined }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, message: data.message || data.error || 'Erro ao solicitar recuperação' };
  return { ok: true };
}

export async function submitPasswordChange(input: {
  token?: string | null;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  acceptTerms?: boolean;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const endpoint = input.token ? '/api/auth/reset-password' : '/api/auth/change-password';
  const payload = input.token
    ? { token: input.token, password: input.newPassword, acceptTerms: input.acceptTerms }
    : {
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        confirmPassword: input.confirmPassword,
        acceptTerms: input.acceptTerms,
      };
  const res = await fetch(endpoint, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
  if (res.ok) return { ok: true };
  const isExpired = res.status === 401 && !input.token && data.error === 'UNAUTHORIZED';
  return {
    ok: false,
    message: isExpired
      ? 'Sessão expirada. Faça login novamente para trocar a senha.'
      : data.message || data.error || 'Erro ao alterar senha',
  };
}
