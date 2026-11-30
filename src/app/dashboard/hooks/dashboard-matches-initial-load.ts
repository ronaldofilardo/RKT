import { logger } from '@/lib/logger';
import { flushPendingAbandons } from '@/hooks/useSessionManager.pending-abandon';
import type { DashboardMatchPayload } from '@/components/dashboard/MatchCard';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { checkAuthAndGetToken, fetchMatchesEndpoint } from './use-dashboard-matches-fetch';

interface InitialLoadDeps {
  stateKey: string;
  controller: AbortController;
  getRouter: () => AppRouterInstance | null;
  authDoneRef: { current: boolean };
  suspendedDoneRef: { current: boolean };
  loadPage: (key: string, options?: { cursor?: string | null; append?: boolean; controller?: AbortController }) => Promise<void>;
  onPageMissing: (key: string) => void;
  onSuspendedLoaded: (matches: DashboardMatchPayload[]) => void;
}

/** Guarda de sessão, primeira página da aba e lista de sessões suspensas. */
export async function loadInitialDashboardMatches({
  stateKey, controller, getRouter, authDoneRef, suspendedDoneRef, loadPage, onPageMissing, onSuspendedLoaded,
}: InitialLoadDeps): Promise<void> {
  // Guarda de sessão uma única vez, antes de qualquer busca.
  const isAuthOk = await checkAuthAndGetToken(getRouter());
  if (!isAuthOk) {
    onPageMissing(stateKey);
    return;
  }
  if (!authDoneRef.current) {
    authDoneRef.current = true;
    flushPendingAbandons().catch((e) => logger.warn('[fetchDashboardData] flushPendingAbandons falhou:', e));
  }
  await loadPage(stateKey, { controller });
  if (controller.signal.aborted || suspendedDoneRef.current) return;
  // Falha em suspended-sessions nunca apaga a lista principal.
  suspendedDoneRef.current = true;
  const suspended = await fetchMatchesEndpoint('/api/matches/suspended-sessions', getRouter(), controller);
  if (suspended.ok) onSuspendedLoaded(suspended.matches);
  else if (!controller.signal.aborted) logger.warn('[fetchDashboardData] suspended-sessions falhou:', suspended.errorMessage);
}
