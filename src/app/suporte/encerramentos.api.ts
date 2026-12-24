import type { ClosureAuditResponse } from './encerramentos-types';

export async function fetchEncerramentosAudit(): Promise<ClosureAuditResponse | null> {
  const res = await fetch('/api/suporte/encerramentos');
  if (!res.ok) return null;
  return (await res.json()) as ClosureAuditResponse;
}
