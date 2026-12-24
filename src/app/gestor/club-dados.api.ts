import type { ContractAcceptance } from './club-contract-acceptance-section';

export async function fetchClubContractAcceptance(
  documentKey = 'A1_CLUBE_v1',
): Promise<ContractAcceptance | null> {
  const res = await fetch(`/api/legal/accept?documentKey=${encodeURIComponent(documentKey)}`);
  if (!res.ok) return null;
  return (await res.json()) as ContractAcceptance;
}

export async function updateClubData(data: unknown): Promise<void> {
  const res = await fetch('/api/gestor/club', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Falha ao salvar alterações');
}
