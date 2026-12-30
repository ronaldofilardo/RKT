'use client';

import type { FinancialUserItem } from './financeiro-types';

interface FinanceiroUserIdentityCellProps {
  user: FinancialUserItem;
  onInspectExemption?: (user: FinancialUserItem) => void;
}

export function hasInspectableExemption(user: FinancialUserItem): boolean {
  if (user.isClubOnlyMember) return false;
  if (!user.exemptionTargetType || !user.exemptionTargetId) return false;
  return user.status === 'EXEMPT' || user.status === 'EXEMPTION_EXPIRED' || Boolean(user.feeDiscountSummary);
}

export function FinanceiroUserIdentityCell({ user, onInspectExemption }: FinanceiroUserIdentityCellProps) {
  const canInspect = Boolean(onInspectExemption) && hasInspectableExemption(user);

  return (
    <div className="flex flex-col items-start">
      {canInspect ? (
        <button
          type="button"
          onClick={() => onInspectExemption?.(user)}
          title="Ver política de isenção aplicada e histórico"
          className="font-semibold text-sm text-telemetry-text-primary hover:text-telemetry-blue-light underline decoration-dotted underline-offset-4 text-left transition-colors"
        >
          {user.name}
        </button>
      ) : (
        <span className="font-semibold text-sm text-telemetry-text-primary">{user.name}</span>
      )}
      <span className="text-xs text-telemetry-text-muted">{user.email}</span>
      {user.clubName && <span className="text-[10px] text-telemetry-blue-light">{user.clubName}</span>}
    </div>
  );
}
