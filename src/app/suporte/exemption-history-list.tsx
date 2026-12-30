'use client';

import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import { GRANTED_GUARDIAN_PLAN_LABELS } from '@/core/billing/exemption-policy.types';
import {
  ExemptionStatusBadge,
  formatExemptionDateTime,
  formatExemptionReason,
} from './exemption-status-badge';

interface ExemptionHistoryListProps {
  items: ExemptionHistoryItemDto[];
  emptyText?: string;
}

export function ExemptionHistoryList({
  items,
  emptyText = 'Nenhuma isenção registrada para esta conta.',
}: ExemptionHistoryListProps) {
  if (items.length === 0) {
    return <p className="text-xs text-telemetry-text-muted py-2">{emptyText}</p>;
  }

  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.id} className="p-3 rounded-xl bg-telemetry-card border border-telemetry-border/20 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-telemetry-text-primary">
                {item.layer === 'ACCESS_GRANT' ? 'Camada 1 — Acesso' : 'Camada 2 — Desconto'}
              </span>
              {item.grantedPlanTier && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30">
                  {GRANTED_GUARDIAN_PLAN_LABELS[item.grantedPlanTier]}
                </span>
              )}
            </div>
            <ExemptionStatusBadge status={item.effectiveStatus} />
          </div>

          <p className="text-telemetry-text-secondary">{item.summary}</p>

          {item.matchesEnabled && item.matchLimit !== null && item.matchesUsedAtClose !== null && (
            <p className="text-[11px] text-telemetry-volt">
              Consumo ao encerrar: <strong>{item.matchesUsedAtClose}/{item.matchLimit}</strong> partidas
            </p>
          )}

          <div className="text-[11px] text-telemetry-text-muted space-y-0.5 pt-1 border-t border-telemetry-border/10">
            <p>
              Concedida por <strong className="text-telemetry-text-secondary">{item.grantedByName ?? 'Suporte'}</strong> em {formatExemptionDateTime(item.grantedAt)} · Motivo: {formatExemptionReason(item.reasonCode)}
            </p>
            {item.notes && <p className="italic text-telemetry-text-secondary">Obs.: {item.notes}</p>}
            {(item.revokedAt || item.revokeReason) && (
              <p>
                {item.effectiveStatus === 'SUPERSEDED' ? 'Substituída' : 'Encerrada'} por{' '}
                <strong className="text-telemetry-text-secondary">{item.revokedByName ?? 'Suporte'}</strong>
                {item.revokedAt ? ` em ${formatExemptionDateTime(item.revokedAt)}` : ''}
                {item.revokeReason ? ` — ${item.revokeReason}` : ''}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
