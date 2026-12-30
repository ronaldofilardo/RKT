'use client';

import { useCallback, useEffect, useState } from 'react';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { useInitialCheckoutParams } from '@/hooks/use-initial-checkout-params';
import { fetchAuthMe, refreshAuthMe } from '@/lib/auth-me-client';
import type { BillingAccountState } from '@/types/billing';

interface GuardianBillingSectionProps {
  openPlansToken?: number;
  onBillingChange?: (billing: BillingAccountState | null) => void;
}

export function GuardianBillingSection({
  openPlansToken = 0,
  onBillingChange,
}: GuardianBillingSectionProps) {
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const checkout = useInitialCheckoutParams(['RESPONSAVEL']);

  useEffect(() => {
    let cancelled = false;
    fetchAuthMe()
      .then((me) => {
        if (!cancelled && me?.billing) {
          setBilling(me.billing);
          onBillingChange?.(me.billing);
        }
      })
      .catch(() => null);
    return () => { cancelled = true; };
  }, [onBillingChange]);

  const handleRefreshBilling = useCallback(() => {
    refreshAuthMe()
      .then((me) => {
        if (me?.billing) {
          setBilling(me.billing);
          onBillingChange?.(me.billing);
        }
      })
      .catch(() => null);
  }, [onBillingChange]);

  return (
    <BillingOverlayOrchestrator
      hideBar
      billing={billing}
      activeArea="RESPONSAVEL"
      onRefreshBilling={handleRefreshBilling}
      initialCheckoutPlan={checkout.initialPlan}
      initialCheckoutCycle={checkout.initialCycle}
      onInitialCheckoutHandled={checkout.clearParams}
      openPlansToken={openPlansToken}
    />
  );
}
