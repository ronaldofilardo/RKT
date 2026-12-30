'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { AccountFinanceiroPanel } from '@/components/billing/account-financeiro-panel';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { fetchAuthMe } from '@/lib/auth-me-client';
import type { BillingAccountState } from '@/types/billing';

export default function FinanceiroPage() {
  const router = useRouter();
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const [openPlansToken, setOpenPlansToken] = useState(0);

  useEffect(() => {
    void fetchAuthMe().then((me) => {
      if (!me) return;
      if (me.athlete?.isMinor) { router.replace('/atleta' as Route); return; }
      if (me.activeArea === 'GESTOR') { router.replace('/gestor?tab=club&subtab=financeiro' as Route); return; }
      if (me.billing) setBilling(me.billing as BillingAccountState);
    });
  }, [router]);

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary">
      <DashboardChrome title="Financeiro" />
      <BillingOverlayOrchestrator
        billing={billing}
        openPlansToken={openPlansToken}
        hideBar
        onRefreshBilling={() => window.location.reload()}
      />
      <main className="max-w-4xl mx-auto px-4 py-6">
        <AccountFinanceiroPanel
          onOpenPlans={() => setOpenPlansToken((n) => n + 1)}
          onMinorBlocked={() => router.replace('/atleta' as Route)}
        />
      </main>
    </div>
  );
}
