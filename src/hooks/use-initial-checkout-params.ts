'use client';

import { useCallback, useEffect, useState } from 'react';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import type { BillingCycle, BillingTarget, PlanTier } from '@/types/billing';

function normalizeCycle(raw: string | null): BillingCycle {
  const upper = raw?.toUpperCase();
  if (upper === 'YEARLY' || upper === 'ANUAL') return 'YEARLY';
  return 'MONTHLY';
}

function resolveAllowedPlan(
  rawPlan: string | null,
  allowedTargets?: readonly BillingTarget[],
): PlanTier | null {
  if (!rawPlan) return null;
  const upper = rawPlan.trim().toUpperCase();
  const found = BILLING_PLANS.find((p) => p.id.toUpperCase() === upper);
  if (!found) return null;
  if (allowedTargets && !allowedTargets.includes(found.target)) return null;
  return found.id;
}

export function useInitialCheckoutParams(allowedTargets?: readonly BillingTarget[]) {
  const [initialPlan, setInitialPlan] = useState<PlanTier | null>(null);
  const [initialCycle, setInitialCycle] = useState<BillingCycle | null>(null);
  const targetsKey = allowedTargets ? allowedTargets.join(',') : '';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const allowed = targetsKey ? (targetsKey.split(',') as BillingTarget[]) : undefined;
    const plan = resolveAllowedPlan(params.get('plano'), allowed);
    if (!plan) return;
    setInitialPlan(plan);
    setInitialCycle(normalizeCycle(params.get('ciclo')));
  }, [targetsKey]);

  const clearParams = useCallback(() => {
    setInitialPlan(null);
    setInitialCycle(null);
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('plano');
    url.searchParams.delete('ciclo');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return { initialPlan, initialCycle, clearParams };
}
