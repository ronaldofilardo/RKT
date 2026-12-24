export async function anonymizeUserAccount(userId: string): Promise<void> {
  const res = await fetch(`/api/users/${encodeURIComponent(userId)}/anonymize`, { method: 'POST' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao encerrar conta.');
}

export async function cancelPersonalSubscription(): Promise<void> {
  const res = await fetch('/api/billing/subscription/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'VOLUNTARY_SELF_CANCEL' }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Não foi possível cancelar a assinatura.');
}
