'use client';

import React from 'react';
import type { BillingAccountState } from '@/types/billing';
import { resolveBillingBarCopy } from './billing-bar-copy.logic';

interface TrialCounterBarProps {
  billing: BillingAccountState | null;
  activeArea?: string | null;
  onOpenPlans: () => void;
}

export function TrialCounterBar({ billing, activeArea, onOpenPlans }: TrialCounterBarProps) {
  if (!billing || billing.status === 'ACTIVE' || billing.status === 'EXEMPT') {
    return null;
  }

  const copy = resolveBillingBarCopy(billing, activeArea);
  const containerClasses = copy.tone === 'red'
    ? 'bg-telemetry-error/10 border-telemetry-error/30 text-telemetry-error'
    : copy.tone === 'amber'
    ? 'bg-telemetry-alert/10 border-telemetry-alert/30 text-telemetry-alert'
    : 'bg-telemetry-surface border-telemetry-border/15 text-telemetry-text-primary';

  return (
    <aside aria-label="Status da franquia" className={`border-b px-4 py-2.5 transition-colors ${containerClasses}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="shrink-0 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-telemetry-elevated/80 border border-telemetry-border/15">
            {copy.badgeText}
          </span>
          <p className="text-xs sm:text-sm text-telemetry-text-secondary truncate">
            {copy.message}
          </p>
        </div>
        {copy.showCta && (
          <button
            type="button"
            onClick={onOpenPlans}
            className="shrink-0 self-start sm:self-auto px-3 py-1 rounded text-xs font-medium bg-telemetry-blue hover:bg-telemetry-blue/80 text-white transition-colors"
          >
            {copy.ctaLabel}
          </button>
        )}
      </div>
    </aside>
  );
}
