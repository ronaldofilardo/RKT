'use client';

import { useState } from 'react';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import { ExemptionHistoryList } from './exemption-history-list';

interface ExemptionModalHistorySectionProps {
  history: ExemptionHistoryItemDto[];
}

export function ExemptionModalHistorySection({ history }: ExemptionModalHistorySectionProps) {
  const [expanded, setExpanded] = useState(false);
  if (history.length === 0) return null;

  const previousCount = history.filter(
    (item) => item.effectiveStatus !== 'ACTIVE' && item.effectiveStatus !== 'ENDING_CYCLE',
  ).length;

  return (
    <div className="space-y-2 border-t border-telemetry-border/20 pt-3">
      {previousCount > 0 && (
        <div
          role="status"
          className="p-2.5 rounded-lg bg-telemetry-alert/10 border border-telemetry-alert/30 flex items-center justify-between gap-2 text-xs text-telemetry-alert"
        >
          <span>
            Esta conta já teve <strong>{previousCount}</strong> isenção(ões) anterior(es).
          </span>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="font-semibold underline whitespace-nowrap"
          >
            {expanded ? 'Ocultar' : 'Ver histórico'}
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between text-xs font-semibold text-telemetry-text-secondary hover:text-telemetry-text-primary py-1"
      >
        <span>Histórico desta conta ({history.length})</span>
        <span className="text-[11px] text-telemetry-text-muted">{expanded ? '▲ Recolher' : '▼ Expandir'}</span>
      </button>
      {expanded && <ExemptionHistoryList items={history} />}
    </div>
  );
}
