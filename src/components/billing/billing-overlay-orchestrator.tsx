'use client';

import React, { useState, useEffect } from 'react';
import type { BillingAccountState, PlanTier, BillingCycle } from '@/types/billing';
import { TrialCounterBar } from './trial-counter-bar';
import { LastFreeAccessModal } from './last-free-access-modal';
import { PaywallModal } from './paywall-modal';
import { CheckoutModal } from './checkout-modal';

interface BillingOverlayOrchestratorProps {
  billing: BillingAccountState | null;
  activeArea?: string | null;
  onRefreshBilling?: () => void;
  initialCheckoutPlan?: PlanTier | null;
  initialCheckoutCycle?: BillingCycle | null;
  onInitialCheckoutHandled?: () => void;
  openPlansToken?: number;
  hideBar?: boolean;
}

export function BillingOverlayOrchestrator({
  billing,
  activeArea,
  onRefreshBilling,
  initialCheckoutPlan,
  initialCheckoutCycle,
  onInitialCheckoutHandled,
  openPlansToken = 0,
  hideBar = false,
}: BillingOverlayOrchestratorProps) {
  const [showLastFreeModal, setShowLastFreeModal] = useState(false);
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{ planId: PlanTier; cycle: BillingCycle } | null>(null);

  useEffect(() => {
    if (openPlansToken > 0) setShowPaywallModal(true);
  }, [openPlansToken]);

  useEffect(() => {
    if (typeof window === 'undefined' || !billing) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('abrirPlanos') !== '1') return;
    setShowPaywallModal(true);
    url.searchParams.delete('abrirPlanos');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [billing]);

  useEffect(() => {
    if (billing?.status === 'LAST_FREE') {
      const ack = typeof window !== 'undefined' ? sessionStorage.getItem('rkt_last_free_ack') : null;
      if (!ack) setShowLastFreeModal(true);
    }
  }, [billing?.status]);

  useEffect(() => {
    if (!initialCheckoutPlan) return;
    if (billing?.status === 'ACTIVE' || billing?.status === 'EXEMPT') {
      onInitialCheckoutHandled?.();
      return;
    }
    setCheckoutTarget({ planId: initialCheckoutPlan, cycle: initialCheckoutCycle ?? 'MONTHLY' });
  }, [initialCheckoutPlan, initialCheckoutCycle, billing?.status, onInitialCheckoutHandled]);

  const handleProceedLastFree = () => {
    if (typeof window !== 'undefined') sessionStorage.setItem('rkt_last_free_ack', 'true');
    setShowLastFreeModal(false);
  };
  const handleSubscribe = (planId: PlanTier, cycle: BillingCycle) => {
    setShowLastFreeModal(false); setShowPaywallModal(false); setCheckoutTarget({ planId, cycle });
  };

  return (
    <>
      {!hideBar && <TrialCounterBar billing={billing} activeArea={activeArea} onOpenPlans={() => setShowPaywallModal(true)} />}
      <LastFreeAccessModal isOpen={showLastFreeModal} billing={billing} onProceedLastFree={handleProceedLastFree} onSubscribe={handleSubscribe} />
      <PaywallModal isOpen={showPaywallModal} billing={billing} onClose={() => setShowPaywallModal(false)} onSubscribe={handleSubscribe} />

      {checkoutTarget && (
        <CheckoutModal
          isOpen={Boolean(checkoutTarget)}
          planId={checkoutTarget.planId}
          cycle={checkoutTarget.cycle}
          onClose={() => {
            setCheckoutTarget(null);
            onInitialCheckoutHandled?.();
          }}
          onSuccess={() => {
            setCheckoutTarget(null);
            onInitialCheckoutHandled?.();
            if (onRefreshBilling) onRefreshBilling();
            else if (typeof window !== 'undefined') window.location.reload();
          }}
        />
      )}
    </>
  );
}
