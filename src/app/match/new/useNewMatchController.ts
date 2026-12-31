'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import { useNewMatchState } from './useNewMatchState';
import { useNewMatchSelectionActions } from './useNewMatchSelectionActions';
import { useNewMatchSubmissionActions } from './useNewMatchSubmissionActions';
import { useBroadcastEligibility } from './hooks/useBroadcastEligibility';

export function useNewMatchController() {
  const router = useRouter();
  const { toast } = useToast();
  const state = useNewMatchState();
  const selectionActions = useNewMatchSelectionActions(state, router, toast);
  const submissionActions = useNewMatchSubmissionActions(state, router, toast);

  const selectedAthletes = useMemo(
    () => [state.selectedP1, state.selectedP2, state.selectedP1Partner, state.selectedP2Partner],
    [state.selectedP1, state.selectedP2, state.selectedP1Partner, state.selectedP2Partner],
  );
  const broadcastEligibility = useBroadcastEligibility(selectedAthletes);

  const {
    visibility, isPublicTemplate, eventScope,
    setVisibility, setIsPublicTemplate, setEventScope,
  } = state;

  useEffect(() => {
    if (broadcastEligibility.hasBlockedMinors) {
      if (visibility !== 'PRIVATE') setVisibility('PRIVATE');
      if (isPublicTemplate) setIsPublicTemplate(false);
      if (eventScope !== 'PRIVATE_PERSONAL') setEventScope('PRIVATE_PERSONAL');
      return;
    }
    if (broadcastEligibility.hasAvulso) {
      const circleScope = state.ctId ? 'PRIVATE_CLUB' : state.isParticularCoach ? 'PRIVATE_COACH' : 'PRIVATE_PLAYERS';
      if (visibility === 'PUBLIC' || visibility === 'PRIVATE') setVisibility('CIRCLE');
      if (isPublicTemplate) setIsPublicTemplate(false);
      if (eventScope === 'PUBLIC' || eventScope === 'PRIVATE_PERSONAL') setEventScope(circleScope);
    }
  }, [
    broadcastEligibility.hasBlockedMinors,
    broadcastEligibility.hasAvulso,
    state.ctId, state.isParticularCoach,
    visibility, isPublicTemplate, eventScope,
    setVisibility, setIsPublicTemplate, setEventScope,
  ]);

  return {
    router,
    toast,
    broadcastEligibility,
    ...state,
    ...selectionActions,
    ...submissionActions,
  };
}
