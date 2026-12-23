'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { sanitizeNextRedirect } from '@/core/access/safe-redirect.logic';
import {
  completeOnboardingOnServer,
  markOnboardedSession,
  type OnboardingProfile,
  type OnboardingVariant,
} from '@/lib/onboarding';
import {
  markAreaTourDismissed,
  markAreaTourSkippedSession,
  markGuardianAnnotatorTourDone,
  saveActiveTourSession,
} from '@/lib/onboarding-tour-flags';
import { fetchAuthMe } from '@/lib/auth-me-client';
import { getOnboardingContent } from './onboarding-content';
import { resolveOnboardingFromMe } from './use-onboarding-resolver';

export function useOnboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const [userId, setUserId] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [profile, setProfile] = useState<OnboardingProfile | null>(null);
  const [variant, setVariant] = useState<OnboardingVariant | null>(null);
  const [isReplay, setIsReplay] = useState(false);
  const [isMiniTour, setIsMiniTour] = useState(false);
  const [step, setStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState('/dashboard');

  const content = variant ? getOnboardingContent(variant) : null;
  const totalSteps = content?.steps.length ?? 0;

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(paramsKey);

    fetchAuthMe()
      .then((data) => {
        if (cancelled) return;
        const resolved = resolveOnboardingFromMe(data, params);
        setDestination(resolved.destination);
        setArea(resolved.area);
        setProfile(resolved.profile);
        setVariant(resolved.variant);
        setUserId(resolved.userId);
        setIsReplay(resolved.isReplay);
        setIsMiniTour(resolved.isGuardianAnnotatorMini);
        setStep(0);

        if (resolved.shouldSkipToDestination) {
          router.replace(resolved.destination as any);
          return;
        }
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setDestination(sanitizeNextRedirect(params.get('next'), '/dashboard'));
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [paramsKey, router]);

  const finish = useCallback(async (_mode: 'complete' | 'skip' = 'complete') => {
    setSaving(true);
    try {
      if (isMiniTour && userId) {
        markGuardianAnnotatorTourDone(userId);
      } else if (userId && area) {
        if (dontShowAgain) {
          markAreaTourDismissed(userId, area);
          await completeOnboardingOnServer(userId);
        } else if (!isReplay) {
          markAreaTourSkippedSession(userId, area);
          markOnboardedSession(userId);
        }
      }
      router.replace(destination as any);
    } finally {
      setSaving(false);
    }
  }, [area, destination, dontShowAgain, isMiniTour, isReplay, router, userId]);

  const openGuidedDemo = useCallback(() => {
    const target = content?.steps[step];
    if (!variant || !target?.route) return;
    saveActiveTourSession({ variant, stepIndex: step, returnTo: destination });
    router.push(target.route as any);
  }, [content, destination, router, step, variant]);

  return {
    loading, saving, profile, variant, content, step, totalSteps, destination,
    dontShowAgain, setDontShowAgain, isMiniTour,
    nextStep: () => setStep((current) => Math.min(current + 1, Math.max(totalSteps - 1, 0))),
    previousStep: () => setStep((current) => Math.max(current - 1, 0)),
    finish,
    openGuidedDemo,
  };
}
