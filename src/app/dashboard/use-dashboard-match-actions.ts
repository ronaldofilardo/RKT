'use client';

import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';
import type { useRouter } from 'next/navigation';
import { logger } from '@/lib/logger';
import type { DashboardMatchPayload } from '@/components/dashboard/MatchCard';
import type { AppRouteInput } from '@/lib/app-router';
import type { ResumableMatch } from './dashboard.resume';
import type { DeletableMatch, FinishableMatch } from './dashboard.types';
import { useDashboardServerStart } from './use-dashboard-server-start';

type AppRouter = ReturnType<typeof useRouter>;
type Resume = (match: ResumableMatch, options?: { openEditModal?: boolean }) => void;

interface UseDashboardMatchActionsArgs {
  router: AppRouter;
  resumeSuspendedMatch: Resume;
  setMatchToDelete: Dispatch<SetStateAction<DeletableMatch | null>>;
  setMatchToFinish: Dispatch<SetStateAction<FinishableMatch | null>>;
  isReadOnly?: boolean;
}

export function useDashboardMatchActions({
  router,
  resumeSuspendedMatch,
  setMatchToDelete,
  setMatchToFinish,
  isReadOnly = false,
}: UseDashboardMatchActionsArgs) {
  const serverStart = useDashboardServerStart(router);
  const { setSelectedMatchForServer } = serverStart;
  const [matchToEditInfo, setMatchToEditInfo] = useState<DashboardMatchPayload | null>(null);

  const openMatchDetails = useCallback((match: ResumableMatch) => {
    logger.debug('[DashboardPage] match click', match.id, match.state);
    if (match.state === 'FINISHED') {
      router.push(`/match/${match.id}/report` as AppRouteInput);
    } else if (isReadOnly) {
      return;
    } else if (match.suspendedSessionId || match.matchStateSnapshot) {
      resumeSuspendedMatch(match, { openEditModal: false });
    } else if (match.state === 'SCHEDULED' || !match.initialServerId) {
      setSelectedMatchForServer(match);
    } else {
      router.push(`/match/${match.id}/scoring` as AppRouteInput);
    }
  }, [router, isReadOnly, resumeSuspendedMatch, setSelectedMatchForServer]);

  const resumeMatch = useCallback((match: ResumableMatch) => {
    if (isReadOnly) return;
    logger.debug('[DashboardPage] resume match directly', match.id);
    if (match.suspendedSessionId || match.matchStateSnapshot) {
      resumeSuspendedMatch(match, { openEditModal: false });
    } else {
      router.push(`/match/${match.id}/scoring` as AppRouteInput);
    }
  }, [router, isReadOnly, resumeSuspendedMatch]);

  const openMatchEditScore = useCallback((match: ResumableMatch) => {
    if (isReadOnly) return;
    logger.debug('[DashboardPage] edit score match', match.id);
    if (match.suspendedSessionId || match.matchStateSnapshot) {
      resumeSuspendedMatch(match, { openEditModal: true });
    } else {
      router.push(`/match/${match.id}/scoring?modal=edit-score` as AppRouteInput);
    }
  }, [router, isReadOnly, resumeSuspendedMatch]);

  const openMatchReport = useCallback((match: DashboardMatchPayload, tab?: string) => {
    const query = tab ? `?tab=${tab}` : '';
    router.push(`/match/${match.id}/report${query}` as AppRouteInput);
  }, [router]);

  const finishMatch = useCallback((match: FinishableMatch) => {
    if (!isReadOnly) setMatchToFinish(match);
  }, [isReadOnly, setMatchToFinish]);

  const openMatchEditInfo = useCallback((match: DashboardMatchPayload) => {
    if (isReadOnly) return;
    logger.debug('[DashboardPage] edit match info', match.id);
    setMatchToEditInfo(match);
  }, [isReadOnly]);

  const deleteMatch = useCallback((match: DeletableMatch) => {
    if (!isReadOnly) setMatchToDelete(match);
  }, [isReadOnly, setMatchToDelete]);

  return {
    ...serverStart,
    matchToEditInfo,
    setMatchToEditInfo,
    openMatchDetails,
    resumeMatch,
    openMatchEditScore,
    openMatchReport,
    finishMatch,
    openMatchEditInfo,
    deleteMatch,
  };
}
