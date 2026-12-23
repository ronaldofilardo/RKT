"use client";

import { DashboardChrome } from "./components/DashboardChrome";
import { DashboardViewRouter } from "./components/DashboardViewRouter";
import { DashboardMatchModals } from "./components/DashboardMatchModals";
import { ShareSpectateModal } from "@/components/scoring/ShareSpectateModal";
import { VIEW_TITLES } from "./dashboard-view.logic";
import { useDashboardPageModel } from "./use-dashboard-page-model";
import { useDashboardMatchActions } from "./use-dashboard-match-actions";
import { useDashboardSetSummary } from "./use-dashboard-set-summary";
import { useDashboardShare } from "./hooks/use-dashboard-share";
import { useDashboardAuthMe } from "./hooks/use-dashboard-auth-me";
import { useInitialCheckoutParams } from "@/hooks/use-initial-checkout-params";
import { BillingOverlayOrchestrator } from "@/components/billing/billing-overlay-orchestrator";
import { DashboardLegalGate } from "./components/DashboardLegalGate";
import { DashboardEmancipationNotice } from "./components/DashboardEmancipationNotice";
import { ClosedAccountStatus, SuspendedStatus } from "@/app/gestor/status-pages";
import { TourAutoGate } from "@/components/tour/tour-auto-gate";
import { homeForArea, type AreaCode } from "@/core/access/areas";

export default function DashboardPage() {
  const model = useDashboardPageModel();
  const auth = useDashboardAuthMe();
  const actions = useDashboardMatchActions({
    ...model,
    isReadOnly: auth.billing?.status === 'EXPIRED' || auth.billing?.status === 'PAST_DUE' || auth.billing?.status === 'INACTIVE',
  });
  const summary = useDashboardSetSummary();
  const share = useDashboardShare();
  const checkout = useInitialCheckoutParams(['ATLETA_INDEPENDENTE', 'TREINADOR_PARTICULAR']);

  const isClubArea = auth.activeArea === 'TREINADOR_CLUBE' || auth.activeArea === 'GESTOR';
  if (isClubArea && auth.ctClosureStatus === 'APPROVED') return <ClosedAccountStatus />;
  if (isClubArea && auth.ctStatus === 'SUSPENDED') return <SuspendedStatus />;

  return (
    <div className="min-h-screen bg-telemetry-base text-telemetry-text-primary">
      <TourAutoGate
        userId={auth.userId}
        activeArea={auth.activeArea}
        returnTo={auth.activeArea ? homeForArea(auth.activeArea as AreaCode) : '/dashboard'}
      />
      <DashboardChrome
        user={model.user}
        navigateToTarget={model.navigateToTarget}
        onContextSwitched={model.fetchDashboardData}
        title={VIEW_TITLES[model.view] ?? 'Início'}
        onBack={() => model.navigateToTarget('dashboard')}
        showBackButton={model.view !== 'dashboard'}
      />

      <BillingOverlayOrchestrator billing={auth.billing} activeArea={auth.activeArea} initialCheckoutPlan={checkout.initialPlan} initialCheckoutCycle={checkout.initialCycle} onInitialCheckoutHandled={checkout.clearParams} />
      <DashboardLegalGate activeArea={auth.activeArea} billingTarget={auth.billing?.target ?? null} />
      <DashboardEmancipationNotice
        emancipationStatus={auth.emancipationStatus}
        activeArea={auth.activeArea}
        userId={auth.userId}
      />

      <main className="max-w-4xl mx-auto px-4 py-6">
        <DashboardViewRouter
          view={model.view} loading={model.loading}
          ctId={auth.ctId} ctName={auth.ctName} userId={auth.userId} userName={auth.userName}
          followedPlayerIds={auth.followedPlayerIds} activeArea={auth.activeArea} isClubAthlete={auth.isClubAthlete}
          {...model.filters}
          suspendedFromApi={model.suspendedFromApi}
          errorMessage={model.errorMessage}
          onRetry={model.fetchDashboardData}
          nextCursor={model.nextCursor}
          onLoadMore={model.loadMore}
          loadingMore={model.loadingMore}
          navigateToTarget={model.navigateToTarget}
          openMatchDetails={actions.openMatchDetails} openMatchReport={actions.openMatchReport}
          finishMatch={actions.finishMatch} deleteMatch={actions.deleteMatch}
          openMatchEditScore={actions.openMatchEditScore} resumeMatch={actions.resumeMatch}
          openMatchSetSummary={summary.openMatchSetSummary} openMatchEditInfo={actions.openMatchEditInfo}
          onShareMatch={share.openShareModal}
        />
      </main>

      <DashboardMatchModals
        matchToDelete={model.matchToDelete} onCancelDelete={() => model.setMatchToDelete(null)}
        onConfirmDelete={() => { model.confirmDeleteMatch("hard"); model.setMatchToDelete(null); }}
        matchToFinish={model.matchToFinish} onCancelFinish={() => model.setMatchToFinish(null)}
        onConfirmFinish={model.confirmFinishMatch} serverMatch={actions.selectedMatchForServer}
        startingMatch={actions.startingMatch} onSelectServer={actions.selectServingPlayer}
        onCloseServer={() => actions.setSelectedMatchForServer(null)} setSummaryMatch={summary.setSummaryMatch}
        setSummaryTimelinePoints={summary.setSummaryTimelinePoints} completedSetsCount={summary.completedSetsCount}
        completedSetsData={summary.completedSetsData} onCloseSetSummary={() => summary.setSetSummaryMatch(null)}
        onResumeSetSummary={() => {
          if (!summary.setSummaryMatch) return; const m = summary.setSummaryMatch;
          summary.setSetSummaryMatch(null); actions.resumeMatch(m);
        }}
        editMatch={actions.matchToEditInfo} onCloseEditInfo={() => actions.setMatchToEditInfo(null)}
        onSuccessEditInfo={() => { model.fetchDashboardData(); actions.setMatchToEditInfo(null); }}
      />

      {share.matchToShare && (
        <ShareSpectateModal matchId={share.matchToShare.id} isOpen={Boolean(share.matchToShare)} onClose={share.closeShareModal} />
      )}
    </div>
  );
}
