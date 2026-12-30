'use client';

import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import { GRANTED_GUARDIAN_PLAN_LABELS } from '@/core/billing/exemption-policy.types';
import {
  ExemptionStatusBadge,
  formatExemptionDateTime,
  formatExemptionReason,
} from '../exemption-status-badge';

interface FinanceiroExemptionRowProps {
  item: ExemptionHistoryItemDto;
  onInspect: (item: ExemptionHistoryItemDto) => void;
  onManage: (item: ExemptionHistoryItemDto) => void;
}

export function FinanceiroExemptionRow({ item, onInspect, onManage }: FinanceiroExemptionRowProps) {
  return (
    <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/40 transition-colors">
      <td className="p-3">
        <div className="flex flex-col items-start">
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="font-semibold text-sm text-telemetry-text-primary hover:text-telemetry-blue-light underline decoration-dotted underline-offset-4 text-left"
          >
            {item.targetName}
          </button>
          {item.targetSubtitle && <span className="text-xs text-telemetry-text-muted">{item.targetSubtitle}</span>}
          <span className="text-[10px] text-telemetry-blue-light">{item.targetType === 'CT' ? 'Academia' : 'Conta PF'}</span>
        </div>
      </td>
      <td className="p-3">
        <div className="flex flex-col gap-1 items-start">
          <span className="text-xs font-medium text-telemetry-text-primary">
            {item.layer === 'ACCESS_GRANT' ? 'Acesso Gratuito' : 'Desconto'}
          </span>
          {item.grantedPlanTier && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30">
              {GRANTED_GUARDIAN_PLAN_LABELS[item.grantedPlanTier]}
            </span>
          )}
        </div>
      </td>
      <td className="p-3 max-w-xs">
        <p className="text-xs text-telemetry-text-secondary">{item.summary}</p>
        {item.matchesEnabled && item.matchLimit !== null && item.matchesUsedAtClose !== null && (
          <p className="text-[10px] text-telemetry-volt mt-0.5">
            Usou {item.matchesUsedAtClose}/{item.matchLimit} partidas
          </p>
        )}
        {item.notes && <p className="text-[10px] text-telemetry-text-muted italic mt-0.5 truncate" title={item.notes}>{item.notes}</p>}
      </td>
      <td className="p-3">
        <div className="flex flex-col gap-1 items-start">
          <ExemptionStatusBadge status={item.effectiveStatus} />
          <span className="text-[10px] text-telemetry-text-muted">{formatExemptionReason(item.reasonCode)}</span>
        </div>
      </td>
      <td className="p-3 text-xs text-telemetry-text-muted">
        {item.revokedAt || item.revokeReason ? (
          <>
            <p className="text-telemetry-text-secondary font-medium">{item.revokedByName ?? 'Suporte'}</p>
            {item.revokedAt && <p className="text-[10px]">{formatExemptionDateTime(item.revokedAt)}</p>}
            {item.revokeReason && <p className="text-[10px] italic truncate max-w-[160px]" title={item.revokeReason}>{item.revokeReason}</p>}
          </>
        ) : '—'}
      </td>
      <td className="p-3 text-right">
        <button type="button" onClick={() => onManage(item)} className="text-xs font-semibold text-telemetry-blue hover:underline whitespace-nowrap">
          Gerenciar
        </button>
      </td>
    </tr>
  );
}
