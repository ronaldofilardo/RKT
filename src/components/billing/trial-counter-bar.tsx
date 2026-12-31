'use client';

import React, { useState } from 'react';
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
  const [expanded, setExpanded] = useState(false);

  if (!shouldShowBillingBanner(billing) || !billing) return null;

  const copy = resolveBillingBarCopy(billing, activeArea);
  const hasDetails = Boolean(copy.summary && copy.details);

  return (
    <aside aria-label="Status da franquia" className={`border-b transition-colors ${TONE_CLASSES[copy.tone]}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
          <span className="shrink-0 px-2.5 py-0.5 rounded-md text-xs font-medium bg-telemetry-elevated/80 border border-telemetry-border/15">
            {copy.badgeText}
          </span>
          {copy.discountPill && (
            <span className="shrink-0 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-telemetry-volt/20 text-telemetry-volt border border-telemetry-volt/35">
              {copy.discountPill}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p title={copy.message} className="text-xs sm:text-sm text-telemetry-text-secondary leading-snug min-w-0">
              {hasDetails ? copy.summary : copy.message}
              {hasDetails && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="ml-1.5 inline text-xs sm:text-sm font-semibold text-telemetry-blue-light underline underline-offset-2 hover:opacity-80 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
                >
                  {expanded ? 'Ler menos' : 'Ler mais'}
                </button>
              )}
            </p>
            {hasDetails && expanded && (
              <p className="mt-1 text-xs sm:text-sm text-telemetry-text-secondary leading-snug">
                {copy.details}
              </p>
            )}
          </div>
        </div>
        {copy.showCta && (
          <button
            type="button"
            onClick={onOpenPlans}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-telemetry-blue hover:bg-telemetry-blue/85 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
          >
            {copy.ctaLabel}
          </button>
        )}
      </div>
    </aside>
  );
}
