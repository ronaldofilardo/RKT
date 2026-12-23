'use client';

import { useCallback, useEffect, useState } from 'react';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import type { BillingCycle, PlanDefinition, PlanTier } from '@/types/billing';
import type { SignupRoleSelection } from './use-signup-form';
import {
  getRecommendedPlanId,
  parseCycleParam,
  parseInitialPlanParam,
  roleToBillingTarget,
} from './signup-plan-mapping.logic';

type ParamsLike = Pick<URLSearchParams, 'get'>;

export function useSignupPlans(
  role: SignupRoleSelection,
  searchParams: ParamsLike,
  enableRemoteFetch = process.env.NODE_ENV !== 'test',
) {
  const startsOpen = role !== '';
  const [isOpen, setIsOpen] = useState(startsOpen);
  const [catalog, setCatalog] = useState<PlanDefinition[]>(BILLING_PLANS);
  const [cycle, setCycle] = useState<BillingCycle>(() => parseCycleParam(searchParams.get('ciclo')));
  const [optedFree, setOptedFree] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanTier | null>(() => {
    if (!startsOpen) return null;
    return parseInitialPlanParam(searchParams.get('plano'), role, BILLING_PLANS)
      ?? getRecommendedPlanId(role, BILLING_PLANS);
  });

  useEffect(() => {
    if (!enableRemoteFetch || typeof fetch !== 'function') return;
    let active = true;
    fetch('/api/public/plans')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.items) && json.items.length > 0) {
          setCatalog(json.items);
        }
      })
      .catch(() => null);
    return () => { active = false; };
  }, [enableRemoteFetch]);

  const initialPlanParam = searchParams.get('plano');
  const openForRole = useCallback((nextRole: SignupRoleSelection) => {
    if (!nextRole) {
      setIsOpen(false);
      setOptedFree(false);
      setSelectedPlanId(null);
      return;
    }
    setIsOpen(true);
    setOptedFree(false);
    setSelectedPlanId(
      parseInitialPlanParam(initialPlanParam, nextRole, catalog)
        ?? getRecommendedPlanId(nextRole, catalog),
    );
  }, [catalog, initialPlanParam]);

  const selectPlan = useCallback((id: PlanTier) => {
    setSelectedPlanId(id);
    setOptedFree(false);
  }, []);

  const chooseFree = useCallback(() => {
    setSelectedPlanId(null);
    setOptedFree(true);
  }, []);

  const target = roleToBillingTarget(role);
  const plansForRole = target ? catalog.filter((p) => p.target === target) : [];
  const recommendedPlanId = getRecommendedPlanId(role, catalog);
  const selectedPlan = plansForRole.find((p) => p.id === selectedPlanId) ?? null;

  return {
    isOpen,
    plansForRole,
    recommendedPlanId,
    selectedPlanId,
    selectedPlan,
    cycle,
    optedFree,
    setCycle,
    openForRole,
    selectPlan,
    chooseFree,
  };
}
