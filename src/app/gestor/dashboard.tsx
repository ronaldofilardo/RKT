'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAreaPath } from '@/hooks/use-area-path';
import type { MeResponse, ClubMatchItem, GestorTab, MemberType } from './types';
import { TabNav } from './tab-nav';
import { DashboardHeader } from './dashboard-header';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { useInitialCheckoutParams } from '@/hooks/use-initial-checkout-params';
import { requestAnnotateMatch } from './gestor-match-actions.logic';
import { useGestorDashboardData } from './use-gestor-dashboard-data';
import { GestorDashboardModals } from './gestor-dashboard-modals';
import { GestorTabContent } from './gestor-tab-content';
import { ClubA1ContractAcceptance } from './club-a1-contract-acceptance';
import { FirstStepsChecklist } from '@/components/onboarding/first-steps-checklist';
import { TourAutoGate } from '@/components/tour/tour-auto-gate';
import { useToast } from '@/components/Toast';

export function GestorDashboard({ me, tab, setTab }: { me: MeResponse; tab: GestorTab; setTab: (tab: GestorTab) => void }) {
  const router = useRouter();
  const toAreaPath = useAreaPath();
  const { toast } = useToast();
  const checkout = useInitialCheckoutParams(['GESTOR_CT']);
  const {
    coaches, athletes, matches, externalMatches, affiliates, requests, unlinkRequests, loading, loadingTabs, tabErrors,
    coachFilter, setCoachFilter, athleteFilter, setAthleteFilter,
    matchesHasMore, loadingMoreMatches, loadMoreMatches, affiliatesHasMore, loadingMoreAffiliates, loadMoreAffiliates,
    athletesHasMore, loadingMoreAthletes, loadMoreAthletes,
    fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchAffiliatesData, fetchRequestsData, fetchUnlinkRequestsData, removeMatchOptimistic,
  } = useGestorDashboardData(tab);

  const [coachSelected, setCoachSelected] = useState<string[]>([]);
  const [athleteSelected, setAthleteSelected] = useState<string[]>([]);
  const [cadastroOpen, setCadastroOpen] = useState(false);
  const [cadastroType, setCadastroType] = useState<MemberType>('TREINADOR');
  const [newAthleteOpen, setNewAthleteOpen] = useState(false);
  const [matchToAssign, setMatchToAssign] = useState<ClubMatchItem | null>(null);
  const [matchToEdit, setMatchToEdit] = useState<ClubMatchItem | null>(null);
  const [matchToFinish, setMatchToFinish] = useState<ClubMatchItem | null>(null);
  const [matchToDelete, setMatchToDelete] = useState<ClubMatchItem | null>(null);
  const gestorCtId = me.memberships.find((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')?.ctId
    ?? me.memberships.find((m) => m.kind === 'GESTOR')?.ctId ?? null;
  const isReadOnly = me.billing?.status === 'EXPIRED' || me.billing?.status === 'PAST_DUE' || me.billing?.status === 'INACTIVE';

  if (loading) return <div className="min-h-dvh flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue" /></div>;

  return (
    <div className="min-h-dvh bg-telemetry-base">
      <TourAutoGate userId={me.user.id} activeArea="GESTOR" returnTo="/clube/gestor" />
      <DashboardChrome title="Painel do Gestor" showMenu={false} initialMe={me} maxWidthClass="max-w-7xl" />
      <BillingOverlayOrchestrator hideBar billing={me.billing ?? null} activeArea="GESTOR" initialCheckoutPlan={checkout.initialPlan} initialCheckoutCycle={checkout.initialCycle} onInitialCheckoutHandled={checkout.clearParams} />
      {me.ctClosureStatus === 'PENDING' && (
        <div role="status" className="bg-telemetry-alert/15 border-b border-telemetry-alert/35 px-4 py-2 text-xs text-telemetry-alert text-center font-medium">
          Pedido de encerramento de conta em análise pelo suporte (prazo de resposta: até 5 dias úteis).
        </div>
      )}
      <ClubA1ContractAcceptance ctId={gestorCtId} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DashboardHeader me={me} />
        <TabNav tab={tab === 'solicitacoes' ? 'athletes' : tab} onTabChange={setTab} />
        <div className="mb-4">
          <FirstStepsChecklist
            userId={me.user.id} profileRole="GESTOR"
            counts={{ coachesCount: coaches.length, athletesCount: athletes.length, matchesCount: matches.length }}
            onStepAction={(id) => setTab(id === 'coach' ? 'coaches' : id === 'athlete' ? 'athletes' : 'matches')}
          />
        </div>
        <GestorTabContent
          tab={tab} currentUserId={me.user.id} isReadOnly={isReadOnly}
          coaches={coaches} athletes={athletes} matches={matches} externalMatches={externalMatches}
          affiliates={affiliates} requests={requests} unlinkRequests={unlinkRequests} loadingTabs={loadingTabs} tabErrors={tabErrors}
          coachFilter={coachFilter} athleteFilter={athleteFilter} onCoachFilterChange={setCoachFilter} onAthleteFilterChange={setAthleteFilter}
          matchesHasMore={matchesHasMore} loadingMoreMatches={loadingMoreMatches} affiliatesHasMore={affiliatesHasMore} loadingMoreAffiliates={loadingMoreAffiliates}
          athletesHasMore={athletesHasMore} loadingMoreAthletes={loadingMoreAthletes} onLoadMoreAthletes={loadMoreAthletes}
          coachSelected={coachSelected} athleteSelected={athleteSelected} setCoachSelected={setCoachSelected} setAthleteSelected={setAthleteSelected}
          onCreateCoach={() => { setCadastroType('TREINADOR'); setCadastroOpen(true); }} onCreateAthlete={() => setNewAthleteOpen(true)}
          onCreateMatch={() => router.push(toAreaPath('/match/new?from=gestor') as any)}
          onAssignCoach={setMatchToAssign} onFinishMatch={setMatchToFinish} onDeleteMatch={setMatchToDelete} onEditMatchInfo={setMatchToEdit}
          onAnnotateMatch={(m) => requestAnnotateMatch(m, (path) => router.push(toAreaPath(path) as any), (message) => toast({ type: 'error', message }), me.user.id)}
          onLoadMoreMatches={loadMoreMatches} onLoadMoreAffiliates={loadMoreAffiliates} onLoadAffiliates={fetchAffiliatesData}
          onRetryAffiliates={() => { void fetchAffiliatesData(true); }} onRefreshCoaches={() => { void fetchCoachesData(true); }}
          onRefreshAthletes={async () => { await fetchAthletesData(true); }} onRefreshMatches={() => { void fetchMatchesData(true); }}
          onRefreshRequests={() => { void fetchRequestsData(true); void fetchAthletesData(true); }}
          onRefreshUnlink={() => { void fetchUnlinkRequestsData(true); void fetchAthletesData(true); void fetchCoachesData(true); }}
        />
        <GestorDashboardModals
          cadastroOpen={cadastroOpen} setCadastroOpen={setCadastroOpen} cadastroType={cadastroType} newAthleteOpen={newAthleteOpen} setNewAthleteOpen={setNewAthleteOpen}
          gestorCtId={gestorCtId} matchToAssign={matchToAssign} setMatchToAssign={setMatchToAssign} matchToEdit={matchToEdit} setMatchToEdit={setMatchToEdit}
          matchToFinish={matchToFinish} setMatchToFinish={setMatchToFinish} matchToDelete={matchToDelete} setMatchToDelete={setMatchToDelete} coaches={coaches}
          fetchCoachesData={() => fetchCoachesData(true)} fetchAthletesData={() => fetchAthletesData(true)} fetchMatchesData={() => fetchMatchesData(true)}
          onRemoveMatch={removeMatchOptimistic}
        />
      </div>
    </div>
  );
}
