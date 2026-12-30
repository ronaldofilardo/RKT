'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthMe } from '@/contexts/AuthMeContext';
import type { BillingCycle, PlanTier } from '@/types/billing';
import { TrialCounterBar } from './trial-counter-bar';
import { PaywallModal } from './paywall-modal';
import { CheckoutModal } from './checkout-modal';
import { isGlobalBillingBannerRoute, shouldShowBillingBanner } from './billing-banner-visibility.logic';

/**
 * Monta o banner persistente de degustação/isenção em todas as rotas autenticadas elegíveis.
 * D1=A: no topo do fluxo (sem colidir com DashboardTopBar sticky); D2=A: oculto em /match/[id]/scoring.
 */
export function GlobalBillingBannerHost() {
  const pathname = usePathname();
  const { me, refresh } = useAuthMe();
  const [showPaywall, setShowPaywall] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{ planId: PlanTier; cycle: BillingCycle } | null>(null);

  const billing = me?.billing ?? null;
  if (!isGlobalBillingBannerRoute(pathname) || !shouldShowBillingBanner(billing)) {
    return null;
  }

  const handleSubscribe = (planId: PlanTier, cycle: BillingCycle) => {
    setShowPaywall(false);
    setCheckoutTarget({ planId, cycle });
  };

  return (
    <>
      <TrialCounterBar
        billing={billing}
        activeArea={me?.activeArea ?? null}
        onOpenPlans={() => setShowPaywall(true)}
      />
      <PaywallModal
        isOpen={showPaywall}
        billing={billing}
        onClose={() => setShowPaywall(false)}
        onSubscribe={handleSubscribe}
      />
      {checkoutTarget && (
        <CheckoutModal
          isOpen
          planId={checkoutTarget.planId}
          cycle={checkoutTarget.cycle}
          onClose={() => setCheckoutTarget(null)}
          onSuccess={() => {
            setCheckoutTarget(null);
            void refresh();
          }}
        />
      )}
    </>
  );
}
