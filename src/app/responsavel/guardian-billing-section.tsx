'use client';

import { useCallback, useEffect, useState } from 'react';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { useInitialCheckoutParams } from '@/hooks/use-initial-checkout-params';
import { fetchAuthMe, refreshAuthMe } from '@/lib/auth-me-client';
import type { BillingAccountState } from '@/types/billing';

interface GuardianBillingSectionProps {
  canOperate: boolean;
}

export function GuardianBillingSection({ canOperate }: GuardianBillingSectionProps) {
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const checkout = useInitialCheckoutParams(['RESPONSAVEL']);

  useEffect(() => {
    if (!canOperate) return;
    let cancelled = false;
    fetchAuthMe()
      .then((me) => {
        if (!cancelled && me?.billing) setBilling(me.billing);
      })
      .catch(() => null);
    return () => { cancelled = true; };
  }, [canOperate]);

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
      initialCheckoutPlan={checkout.initialPlan}
      initialCheckoutCycle={checkout.initialCycle}
      onInitialCheckoutHandled={checkout.clearParams}
    />
  );
}
