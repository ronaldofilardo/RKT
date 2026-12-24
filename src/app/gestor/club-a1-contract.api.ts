export async function fetchGestorClubName(): Promise<string | null> {
  const res = await fetch('/api/gestor/club');
  if (!res.ok) return null;
  const data = await res.json();
  return (data?.data?.name ?? data?.name ?? '').trim() || null;
}

export async function acceptClubContractA1(input: {
  documentKey: string;
  documentVersion: string;
  ctId: string | null;
}): Promise<boolean> {
  const res = await fetch('/api/legal/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentKey: input.documentKey,
      documentVersion: input.documentVersion,
      ctId: input.ctId ?? undefined,
    }),
  });
  if (!res.ok) throw new Error('Falha ao registrar aceite do contrato');
  const data = await res.json();
  return Boolean(data.accepted);
}
