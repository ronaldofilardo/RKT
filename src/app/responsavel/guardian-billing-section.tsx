'use client';

import { useCallback, useEffect, useState } from 'react';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { fetchAuthMe, refreshAuthMe } from '@/lib/auth-me-client';
import type { BillingAccountState, PlanTier } from '@/types/billing';

interface GuardianBillingSectionProps {
  canOperate: boolean;
}

const VALID_GUARDIAN_PLANS = new Set<string>(['RESPONSAVEL_PRO', 'FAMILY']);

export function GuardianBillingSection({ canOperate }: GuardianBillingSectionProps) {
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const [initialPlan, setInitialPlan] = useState<PlanTier | null>(null);

  useEffect(() => {
    if (!canOperate) return;
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('plano');
      if (param && VALID_GUARDIAN_PLANS.has(param)) {
        setInitialPlan(param as PlanTier);
      }
    }
    let cancelled = false;
    fetchAuthMe()
      .then((me) => {
        if (!cancelled && me?.billing) setBilling(me.billing);
      })
      .catch(() => null);
    return () => { cancelled = true; };
  }, [canOperate]);

  const handlePlanHandled = useCallback(() => {
    setInitialPlan(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('plano');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const handleRefreshBilling = useCallback(() => {
    refreshAuthMe()
      .then((me) => {
        if (me?.billing) setBilling(me.billing);
      })
      .catch(() => null);
  }, []);

  if (!canOperate) return null;

  return (
    <BillingOverlayOrchestrator
      billing={billing}
      activeArea="RESPONSAVEL"
      onRefreshBilling={handleRefreshBilling}
      initialCheckoutPlan={initialPlan}
      onInitialCheckoutHandled={handlePlanHandled}
    />
  );
}
