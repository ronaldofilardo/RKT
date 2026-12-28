'use client';

import type { useRouter } from 'next/navigation';
import { ScoringModals } from './ScoringModals';
import { ScoringPageControls } from './scoring-page-controls';
import { useServeInlineControls } from './use-serve-inline-controls';
import { usePiqueToggle } from './use-pique-toggle';
import { useScoringAnnotationFlow } from './use-scoring-annotation-flow';
import { useScoringAnnotationWithPique } from './use-scoring-annotation-with-pique';
import { ScoringPagePlayArea } from './scoring-page-play-area';
import { SyncErrorBanner, SyncStatusBanner, TimelineLoadingOverlay } from './scoring-page-screens';
import {
  useScoringPageChrome,
  type ScoringPageDerived,
  type ScoringPageEffects,
  type ScoringPageState,
} from './use-scoring-page-chrome';
import { homeForProfileString } from '@/core/access/home';
import { useAreaPath } from '@/hooks/use-area-path';
import { PortraitOnlyGuard } from '@/components/scoring/PortraitOnlyGuard';
import { PiqueConfirmDialog } from '@/components/scoring/PiqueConfirmDialog';

type AppRouter = ReturnType<typeof useRouter>;

interface ScoringPageLayoutProps {
  state: ScoringPageState;
  handlers: ScoringPageEffects;
  derived: ScoringPageDerived;
  chrome: ReturnType<typeof useScoringPageChrome>;
  match: NonNullable<ScoringPageState['match']>;
  matchId: string;
  cameFromDashboard: boolean;
  router: AppRouter;
  onNavigateTimeline?: () => void;
}

export function ScoringPageLayout({
  state, handlers, derived, chrome, match, matchId, cameFromDashboard, router, onNavigateTimeline,
}: ScoringPageLayoutProps) {
  const { fontScale } = state;
  const { abandonCurrentSession } = handlers;
  const toAreaPath = useAreaPath();

  const serve = useServeInlineControls(state, handlers, derived);
  const pique = usePiqueToggle({ onEnable: serve.disableDetailsForPique, onDisable: serve.restoreDetailsFromPique });
  const baseAnnotation = useScoringAnnotationFlow(state, handlers, derived, { onServeAction: serve.controls.onAction, dfDetailsEnabled: serve.options.dfDetailsEnabled, requestServeConfirm: serve.requestConfirm });
  const annotation = useScoringAnnotationWithPique({ annotation: baseAnnotation, piqueEnabled: pique.piqueEnabled, serveControls: serve.controls, aceDetailsEnabled: serve.options.aceDetailsEnabled, dfDetailsEnabled: serve.options.dfDetailsEnabled, currentServer: derived.effectiveScoreState?.server ?? 'player1' });
  const navigateReport = () => router.push(toAreaPath(`/match/${matchId}/report`) as any);
  const navigateDashboard = () => router.push(homeForProfileString(sessionStorage.getItem('user_role')) as any);
  const handleClose = async () => { await abandonCurrentSession(); navigateDashboard(); };
  const handleShare = () => chrome.setIsShareModalOpen(true);
  const uid = typeof window !== 'undefined' ? sessionStorage.getItem('user_id') : null;
  const canShare = match.canShare ?? (Boolean(uid && match.createdByUserId === uid) || (typeof window !== 'undefined' && sessionStorage.getItem('user_role') === 'ADMIN'));

  return (
    <div
      className="fixed inset-0 h-[100dvh] overflow-hidden bg-telemetry-base flex flex-col"
      style={{ fontSize: `${fontScale * 100}%` }}
    >
      <div className="flex-1 flex flex-col min-h-0 select-none touch-manipulation overscroll-none">
        <PortraitOnlyGuard>
        <SyncStatusBanner syncStatus={state.syncStatus} />
        {state.error && <SyncErrorBanner message={state.error} onDismiss={() => state.setError(null)} />}

        {chrome.isTimelineLoading && <TimelineLoadingOverlay />}

        <ScoringPagePlayArea
          state={state} handlers={handlers} derived={derived} chrome={chrome}
          match={match} matchId={matchId} serveControls={serve.controls}
          serveOptions={serve.options} piqueOptions={pique} annotation={annotation}
          onNavigateReport={navigateReport} onNavigateDashboard={navigateDashboard}
        />

        <ScoringPageControls
          state={state} handlers={handlers} derived={derived} matchId={matchId}
          serveOptions={serve.options} piqueOptions={pique} onShare={handleShare} onClose={handleClose}
          canShare={canShare} onTimeline={onNavigateTimeline}
        />

        <ScoringModals
          state={state} handlers={handlers} derived={derived} match={match} matchId={matchId}
          annotation={annotation}
          serveMatchPointModal={{ ...serve.serveMatchPointModal, onCancel: () => { serve.serveMatchPointModal.onCancel(); annotation.backToHowEnded(); } }}
          cameFromDashboard={cameFromDashboard} setSummaryModalState={chrome.setSummaryModalState}
          onCloseSetSummary={() => chrome.setSetSummaryModalState((prev) => ({ ...prev, isOpen: false }))}
          isShareModalOpen={chrome.isShareModalOpen}
          onCloseShareModal={() => chrome.setIsShareModalOpen(false)}
          onNavigateDashboard={navigateDashboard} onNavigateReport={navigateReport}
        />
        <PiqueConfirmDialog open={pique.isConfirmOpen} onConfirm={pique.confirmEnable} onCancel={pique.cancelEnable} />
        </PortraitOnlyGuard>
      </div>
    </div>
  );
}
