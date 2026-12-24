export async function signupGestorClub(
  payload: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = await fetch('/api/auth/signup-gestor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      message: data.message || data.error || data.data?.message || data.data?.error || 'Erro ao cadastrar clube',
    };
  }
  return { ok: true };
}
