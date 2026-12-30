'use client';

import { AccountFinanceiroPanel } from '@/components/billing/account-financeiro-panel';

export function GuardianTabFinanceiro({ onOpenPlans }: { onOpenPlans: () => void }) {
  return <AccountFinanceiroPanel onOpenPlans={onOpenPlans} />;
}
