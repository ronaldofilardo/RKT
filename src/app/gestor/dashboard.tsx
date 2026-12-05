'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAreaPath } from '@/hooks/use-area-path';
import type { MeResponse, ClubMatchItem, GestorTab, MemberType } from './types';
import { TabNav } from './tab-nav';
import { CoachesTable } from './coaches-table';
import { AthletesSection } from './athletes-section';
import { ClubMatchesTable } from './club-matches-table';
import { ClubInfo } from './club-info';
import { GestorHelpTab } from './gestor-help-tab';
import { DashboardHeader } from './dashboard-header';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { BillingOverlayOrchestrator } from '@/components/billing/billing-overlay-orchestrator';
import { requestAnnotateMatch } from './gestor-match-actions.logic';
import { countDistinctClubMatches } from './group-club-matches.logic';
import { useGestorDashboardData } from './use-gestor-dashboard-data';
import { GestorDashboardModals } from './gestor-dashboard-modals';
import { ClubA1ContractAcceptance } from './club-a1-contract-acceptance';
import { useToast } from '@/components/Toast';

interface GestorDashboardProps {
  me: MeResponse;
  tab: GestorTab;
  setTab: (tab: GestorTab) => void;
}

export function GestorDashboard({ me, tab, setTab }: GestorDashboardProps) {
  const router = useRouter();
  const toAreaPath = useAreaPath();
  const { toast } = useToast();
  const {
    coaches, athletes, matches, externalMatches, matchesTotal, affiliates, requests, loading, loadingTabs,
    matchesHasMore, loadingMoreMatches, loadMoreMatches, affiliatesHasMore, loadingMoreAffiliates, loadMoreAffiliates,
    fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchAffiliatesData, fetchRequestsData, removeMatchOptimistic,
  } = useGestorDashboardData(tab);

  const [coachSelected, setCoachSelected] = useState<string[]>([]);
  const [athleteSelected, setAthleteSelected] = useState<string[]>([]);
  const [cadastroOpen, setCadastroOpen] = useState(false);
  const [cadastroType, setCadastroType] = useState<MemberType>('TREINADOR');
  const [newAthleteOpen, setNewAthleteOpen] = useState(false);
  const [matchToAssign, setMatchToAssign] = useState<ClubMatchItem | null>(null);
  const [matchToEdit, setMatchToEdit] = useState<ClubMatchItem | null>(null);
  const [matchToDelete, setMatchToDelete] = useState<ClubMatchItem | null>(null);

  const gestorCtId = me.memberships.find((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')?.ctId
    ?? me.memberships.find((m) => m.kind === 'GESTOR')?.ctId ?? null;
  const isReadOnly = me.billing?.status === 'EXPIRED';

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue" /></div>;

  return (
    <div className="min-h-screen bg-telemetry-base">
      <DashboardChrome title="Painel do Gestor" showMenu={false} initialMe={me} />
      <BillingOverlayOrchestrator billing={me.billing ?? null} activeArea="GESTOR" />
      {me.ctClosureStatus === 'PENDING' && (
        <div role="status" className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-200 text-center">
          Pedido de encerramento de conta em análise pelo suporte (prazo de resposta: até 5 dias úteis).
        </div>
      )}
      <ClubA1ContractAcceptance ctId={gestorCtId} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DashboardHeader me={me} />
        <TabNav tab={tab === 'solicitacoes' ? 'athletes' : tab} onTabChange={setTab} coachesCount={coaches.length} athletesCount={athletes.length} matchesCount={(matchesTotal ?? countDistinctClubMatches(matches)) + externalMatches.length} />
        <div className="space-y-6">
          {tab === 'coaches' && <CoachesTable coaches={coaches} isReadOnly={isReadOnly} selectedIds={coachSelected} onSelectChange={(id, chk) => setCoachSelected((p) => chk ? [...p, id] : p.filter((x) => x !== id))} onSelectAll={(chk) => setCoachSelected(chk ? coaches.map((c) => c.user.id) : [])} onCreateCoach={() => { setCadastroType('TREINADOR'); setCadastroOpen(true); }} onRefresh={() => fetchCoachesData(true)} />}
          {(tab === 'athletes' || tab === 'solicitacoes') && <AthletesSection athletes={athletes} affiliates={affiliates} affiliatesLoading={loadingTabs.affiliates} affiliatesHasMore={affiliatesHasMore} loadingMoreAffiliates={loadingMoreAffiliates} onLoadMoreAffiliates={loadMoreAffiliates} requests={requests} isReadOnly={isReadOnly} selectedIds={athleteSelected} onSelectChange={(id, chk) => setAthleteSelected((p) => chk ? [...p, id] : p.filter((x) => x !== id))} onSelectAll={(chk) => setAthleteSelected(chk ? athletes.map((a) => a.player.id) : [])} onCreateAthlete={() => setNewAthleteOpen(true)} onRefresh={async () => { await fetchAthletesData(true); }} onLoadAffiliates={fetchAffiliatesData} onRefreshRequests={() => { fetchRequestsData(true); fetchAthletesData(true); }} />}
          {tab === 'matches' && (
            <ClubMatchesTable
              matches={matches} externalMatches={externalMatches} loading={loadingTabs.matches}
              hasMore={matchesHasMore} loadingMore={loadingMoreMatches} onLoadMore={loadMoreMatches}
              currentUserId={me.user.id} currentUserRole="GESTOR" isReadOnly={isReadOnly}
              onCreateMatch={() => router.push(toAreaPath('/match/new?from=gestor') as any)} onAssignCoach={setMatchToAssign}
              onDeleteMatch={setMatchToDelete} onRequestDeleteMatch={() => {}}
              onAnnotateMatch={(m) => requestAnnotateMatch(m, (path) => router.push(toAreaPath(path) as any), (message) => toast({ type: 'error', message }), me.user.id)}
              onEditMatchInfo={setMatchToEdit}
            />
          )}
          {tab === 'club' && <ClubInfo />}
          {tab === 'help' && <GestorHelpTab />}
        </div>
        <GestorDashboardModals
          cadastroOpen={cadastroOpen} setCadastroOpen={setCadastroOpen} cadastroType={cadastroType}
          newAthleteOpen={newAthleteOpen} setNewAthleteOpen={setNewAthleteOpen} gestorCtId={gestorCtId}
          matchToAssign={matchToAssign} setMatchToAssign={setMatchToAssign}
          matchToEdit={matchToEdit} setMatchToEdit={setMatchToEdit}
          matchToDelete={matchToDelete} setMatchToDelete={setMatchToDelete}
          coaches={coaches} fetchCoachesData={() => fetchCoachesData(true)} fetchAthletesData={() => fetchAthletesData(true)} fetchMatchesData={() => fetchMatchesData(true)}
          onRemoveMatch={removeMatchOptimistic}
        />
      </div>
    </div>
  );
}
