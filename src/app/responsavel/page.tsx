'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ResponsavelMajorityClosedCard } from './responsavel-empty-states';
import { useGuardianDependents } from './use-guardian-dependents';
import { useGuardianMatches } from './use-guardian-matches';
import { GuardianTopBar } from './guardian-topbar';
import { GuardianBillingSection } from './guardian-billing-section';
import { GuardianTabsNav, type GuardianTab } from './guardian-tabs-nav';
import { GuardianTabPanel } from './guardian-tab-panel';
import { ResponsavelB3Acceptance } from './responsavel-b3-acceptance';
import { GuardianAnnotatorTourTrigger } from '@/components/tour/guardian-annotator-tour-trigger';
import { GuardianHeaderActions } from './guardian-header-actions';
import { TourAutoGate } from '@/components/tour/tour-auto-gate';
import type { BillingAccountState } from '@/types/billing';
import { isOperationalExemptionBilling } from '@/core/billing/exemption-policy.types';

const AddDependentModal = dynamic(() => import('./add-dependent-modal').then((m) => m.AddDependentModal));

function LazyAddDependentModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  return open ? <AddDependentModal open={open} onClose={onClose} onCreated={onCreated} /> : null;
}

const isPaidBilling = (b: BillingAccountState | null) =>
  b?.status === 'ACTIVE' || isOperationalExemptionBilling(b);

export default function ResponsavelPage() {
  const [tab, setTab] = useState<GuardianTab>('autorizacoes');
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [openPlansToken, setOpenPlansToken] = useState(0);
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const { dependents, canOperate, accountClosedByMajority, loading, error, mutatingId, toggleConsent, refetch } = useGuardianDependents();
  const { matches, loading: matchesLoading } = useGuardianMatches();

  useEffect(() => {
    if (dependents.length > 0 && !dependents.some((d) => d.playerId === selectedPlayerId)) setSelectedPlayerId(dependents[0].playerId);
  }, [dependents, selectedPlayerId]);

  const activePlayerId = selectedPlayerId || dependents[0]?.playerId;
  const handleDependentCreated = (newPlayerId: string) => { setAddModalOpen(false); setSelectedPlayerId(newPlayerId); void refetch(); };

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary">
      <TourAutoGate activeArea="RESPONSAVEL" returnTo="/responsavel" />
      <ResponsavelB3Acceptance />
      <GuardianTopBar />
      <GuardianBillingSection openPlansToken={openPlansToken} onBillingChange={setBilling} />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h2 className="text-2xl font-semibold tracking-tight text-telemetry-text-primary">
              Família e Dependentes
            </h2>
            <p className="text-xs sm:text-sm text-telemetry-text-muted">
              Gestão de dependentes menores (ECA Digital) e beneficiários do Plano Família sob a LGPD.
            </p>
          </div>
          <GuardianHeaderActions canOperate={canOperate} onAddDependent={() => setAddModalOpen(true)} />
        </div>

        <GuardianAnnotatorTourTrigger canOperate={canOperate} />
        {error && <div className="p-4 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-xl">{error}</div>}
        {loading ? (
          <div className="text-center py-12 text-telemetry-text-muted text-sm">Carregando dados do responsável...</div>
        ) : accountClosedByMajority ? (
          <ResponsavelMajorityClosedCard />
        ) : (
          <div className="space-y-6">
            <GuardianTabsNav currentTab={tab} onSelectTab={setTab} matchesCount={matches.length} />
            <GuardianTabPanel
              tab={tab} dependents={dependents} activePlayerId={activePlayerId} onSelectPlayer={setSelectedPlayerId}
              canOperate={canOperate} canCreateMatch={Boolean(billing?.canCreateMatch)} hasActivePaidPlan={isPaidBilling(billing)}
              mutatingId={mutatingId} matches={matches} matchesLoading={matchesLoading}
              onOpenPlans={() => setOpenPlansToken((n) => n + 1)} onToggleConsent={toggleConsent} onRefetch={() => { void refetch(); }}
            />
          </div>
        )}
      </main>
      <LazyAddDependentModal open={addModalOpen} onClose={() => setAddModalOpen(false)} onCreated={handleDependentCreated} />
    </div>
  );
}
