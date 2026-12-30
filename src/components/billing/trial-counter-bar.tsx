'use client';

import React from 'react';
import type { BillingAccountState } from '@/types/billing';
import { resolveBillingBarCopy } from './billing-bar-copy.logic';
import { shouldShowBillingBanner } from './billing-banner-visibility.logic';

interface TrialCounterBarProps {
  billing: BillingAccountState | null;
  activeArea?: string | null;
  onOpenPlans: () => void;
}

const TONE_CLASSES: Record<'red' | 'amber' | 'info' | 'neutral', string> = {
  red: 'bg-telemetry-error/10 border-telemetry-error/30 text-telemetry-error',
  amber: 'bg-telemetry-alert/10 border-telemetry-alert/30 text-telemetry-alert',
  info: 'bg-telemetry-blue/10 border-telemetry-blue/30 text-telemetry-blue-light',
  neutral: 'bg-telemetry-surface border-telemetry-border/15 text-telemetry-text-primary',
};

export function TrialCounterBar({ billing, activeArea, onOpenPlans }: TrialCounterBarProps) {
  if (!shouldShowBillingBanner(billing) || !billing) return null;

  const copy = resolveBillingBarCopy(billing, activeArea);

  return (
    <aside aria-label="Status da franquia" className={`border-b px-4 py-2.5 transition-colors ${TONE_CLASSES[copy.tone]}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="shrink-0 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-telemetry-elevated/80 border border-telemetry-border/15">
            {copy.badgeText}
          </span>
          {copy.discountPill && (
            <span className="shrink-0 px-2 py-0.5 rounded text-xs font-bold bg-telemetry-volt/20 text-telemetry-volt border border-telemetry-volt/35">
              {copy.discountPill}
            </span>
          )}
          <p title={copy.message} className="text-xs sm:text-sm text-telemetry-text-secondary truncate">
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
