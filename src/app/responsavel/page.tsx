'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ResponsavelMajorityClosedCard, ResponsavelNoDependentsCard } from './responsavel-empty-states';
import { useGuardianDependents } from './use-guardian-dependents';
import { useGuardianMatches } from './use-guardian-matches';
import { GuardianTopBar } from './guardian-topbar';
import { GuardianBillingSection } from './guardian-billing-section';
import { GuardianTabsNav, type GuardianTab } from './guardian-tabs-nav';
import { GuardianTabAutorizacoes } from './guardian-tab-autorizacoes';
import { ResponsavelB3Acceptance } from './responsavel-b3-acceptance';
import { DependentSelector } from './dependent-selector';
import { GuardianAnnotatorTourTrigger } from '@/components/tour/guardian-annotator-tour-trigger';
import { TourReplayButton } from '@/components/tour/tour-replay-button';
import { TourAutoGate } from '@/components/tour/tour-auto-gate';
import type { BillingAccountState } from '@/types/billing';

const GuardianTabPartidas = dynamic(() => import('./guardian-tab-partidas').then((m) => m.GuardianTabPartidas));
const GuardianTabAvisos = dynamic(() => import('./guardian-tab-avisos').then((m) => m.GuardianTabAvisos));
const GuardianTabAcessos = dynamic(() => import('./guardian-tab-acessos').then((m) => m.GuardianTabAcessos));
const GuardianTabDadosPessoais = dynamic(() => import('./guardian-tab-dados-pessoais').then((m) => m.GuardianTabDadosPessoais));
const GuardianTabAjuda = dynamic(() => import('./guardian-tab-ajuda').then((m) => m.GuardianTabAjuda));
const AddDependentModal = dynamic(() => import('./add-dependent-modal').then((m) => m.AddDependentModal));

function LazyAddDependentModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  return open ? <AddDependentModal open={open} onClose={onClose} onCreated={onCreated} /> : null;
}

const isPaidBilling = (b: BillingAccountState | null) =>
  b?.status === 'ACTIVE' || (b?.status === 'EXEMPT' && Boolean(b?.canCreateMatch));
export default function ResponsavelPage() {
  const [tab, setTab] = useState<GuardianTab>('autorizacoes');
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [openPlansToken, setOpenPlansToken] = useState(0);
  const [billing, setBilling] = useState<BillingAccountState | null>(null);
  const { dependents, canOperate, accountClosedByMajority, loading, error, mutatingId, toggleConsent, refetch } = useGuardianDependents();
  const { matches, loading: matchesLoading } = useGuardianMatches();
  const hasActivePaidPlan = isPaidBilling(billing);
  const canCreateMatch = Boolean(billing?.canCreateMatch);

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
      <main className="max-w-4xl mx-auto p-4 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2"><span>👪</span> Meus Dependentes</h2>
            <p className="text-xs text-telemetry-text-muted">Supervisão parental e acompanhamento sob o ECA Digital (Lei 15.211/2025) e LGPD.</p>
          </div>
          <div className="flex items-center gap-2">
            <TourReplayButton area="RESPONSAVEL" next="/responsavel" />
            <button type="button" onClick={() => setAddModalOpen(true)} className="px-3.5 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold cursor-pointer">+ Adicionar dependente</button>
          </div>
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
            {tab === 'ajuda' ? <GuardianTabAjuda /> : tab === 'meus-dados' ? <GuardianTabDadosPessoais dependents={dependents} onDependentUpdated={() => { void refetch(); }} /> : dependents.length === 0 ? (
              <ResponsavelNoDependentsCard />
            ) : (
              <>
                {tab === 'autorizacoes' && (
                  <GuardianTabAutorizacoes dependents={dependents} canOperate={canOperate} showUpgradeBanner={!hasActivePaidPlan} upgrading={false} mutatingId={mutatingId} onUpgrade={() => setOpenPlansToken((n) => n + 1)} onToggleConsent={toggleConsent} />
                )}
                {tab === 'partidas' && <GuardianTabPartidas matches={matches} loading={matchesLoading} canCreateMatch={canCreateMatch} />}
                {(tab === 'avisos' || tab === 'acessos') && (
                  <DependentSelector dependents={dependents} selectedPlayerId={activePlayerId ?? ''} onChange={setSelectedPlayerId} />
                )}
                {tab === 'avisos' && <GuardianTabAvisos playerId={activePlayerId} onClubLinked={() => { void refetch(); }} />}
                {tab === 'acessos' && <GuardianTabAcessos playerId={activePlayerId} />}
              </>
            )}
          </div>
        )}
      </main>
      <LazyAddDependentModal open={addModalOpen} onClose={() => setAddModalOpen(false)} onCreated={handleDependentCreated} />
    </div>
  );
}
