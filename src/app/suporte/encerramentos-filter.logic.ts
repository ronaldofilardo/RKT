import type { ClosureOrigin, ClosureEntityKind } from '@/domain/account-closure-audit-rules';
import type { ClosureAuditResponse } from './encerramentos-types';

export function buildOriginFilterButtons(summary?: ClosureAuditResponse['summary']) {
  const buttons: Array<{ id: 'ALL' | ClosureOrigin; label: string }> = [
    { id: 'ALL', label: `Todos (${summary?.totalEntities ?? 0})` },
    { id: 'REQUESTED', label: `Solicitação (${summary?.requestedCount ?? 0})` },
    { id: 'NON_PAYMENT_CLOSED', label: `Inadimplência Encerrada (${summary?.nonPaymentClosedCount ?? 0})` },
    { id: 'NON_PAYMENT_PAST_DUE', label: `Em Atraso D+6–29 (${summary?.pastDueCount ?? 0})` },
  ];
  return buttons;
}

export function filterEncerramentos(
  data: ClosureAuditResponse | null,
  search: string,
  originFilter: 'ALL' | ClosureOrigin,
  kindFilter: 'ALL' | ClosureEntityKind,
) {
  const q = search.trim().toLowerCase();
  return (data?.items ?? []).filter((item) => {
    if (originFilter !== 'ALL' && item.origin !== originFilter) return false;
    if (kindFilter !== 'ALL' && item.entityKind !== kindFilter) return false;
    if (!q) return true;
    return (
      item.entityName.toLowerCase().includes(q) ||
      item.impactedUsers.some((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  });
}
