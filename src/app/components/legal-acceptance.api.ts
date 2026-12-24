export async function acceptLegalDocument(input: {
  documentKey: string;
  documentVersion: string;
  ctId?: string;
}): Promise<boolean> {
  const res = await fetch('/api/legal/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Falha ao registrar aceite');
  const data = await res.json();
  return Boolean(data.accepted);
}
