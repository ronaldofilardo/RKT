'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReportViewTab } from './report-view-tab-bar';
import {
  buildReportTourSteps,
  isReportTourSeen,
  markReportTourSeen,
} from './report-tour.steps';

interface UseReportTourParams {
  hasAdvancedStats: boolean;
  isDoubles: boolean;
  onSelectTab: (tab: ReportViewTab) => void;
}

export function useReportTour({ hasAdvancedStats, isDoubles, onSelectTab }: UseReportTourParams) {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [showBadge, setShowBadge] = useState(false);

  const steps = useMemo(
    () => buildReportTourSteps({ hasAdvancedStats, isDoubles }),
    [hasAdvancedStats, isDoubles],
  );

  useEffect(() => {
    setShowBadge(!isReportTourSeen());
  }, []);

  const goTo = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(idx, steps.length - 1));
    setStepIndex(clamped);
    onSelectTab(steps[clamped].tab);
  }, [onSelectTab, steps]);

  const start = useCallback(() => {
    markReportTourSeen();
    setShowBadge(false);
    setOpen(true);
    goTo(0);
  }, [goTo]);

  const close = useCallback(() => {
    markReportTourSeen();
    setShowBadge(false);
    setOpen(false);
  }, []);

  const next = useCallback(() => { goTo(stepIndex + 1); }, [goTo, stepIndex]);
  const previous = useCallback(() => { goTo(stepIndex - 1); }, [goTo, stepIndex]);

  return {
    open,
    showBadge,
    steps,
    stepIndex,
    currentStep: open ? steps[stepIndex] : null,
    start,
    close,
    next,
    previous,
  };
}
