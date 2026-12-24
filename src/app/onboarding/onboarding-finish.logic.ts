import { completeOnboardingOnServer, markOnboardedSession } from '@/lib/onboarding';
import {
  markAreaTourDismissed,
  markAreaTourSkippedSession,
  markGuardianAnnotatorTourDone,
} from '@/lib/onboarding-tour-flags';

export async function persistOnboardingCompletion(params: {
  isMiniTour: boolean;
  userId: string | null;
  area: string | null;
  dontShowAgain: boolean;
  isReplay: boolean;
}): Promise<void> {
  const { isMiniTour, userId, area, dontShowAgain, isReplay } = params;
  if (isMiniTour && userId) {
    markGuardianAnnotatorTourDone(userId);
    return;
  }
  if (!userId || !area) return;
  if (dontShowAgain) {
    markAreaTourDismissed(userId, area);
    await completeOnboardingOnServer(userId);
  } else if (!isReplay) {
    markAreaTourSkippedSession(userId, area);
    markOnboardedSession(userId);
  }
}
