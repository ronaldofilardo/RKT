'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAuthMe } from '@/lib/auth-me-client';
import { onboardingProfileForArea } from '@/lib/onboarding';
import { shouldShowAreaTour } from '@/lib/onboarding-tour-flags';

interface TourAutoGateProps {
  userId?: string | null;
  activeArea?: string | null;
  returnTo: string;
}

export function TourAutoGate({ userId, activeArea, returnTo }: TourAutoGateProps) {
  const router = useRouter();

  useEffect(() => {
    const profile = onboardingProfileForArea(activeArea);
    if (!profile) return;
    const check = (uid: string | null | undefined) => {
      if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('plano')) return;
      if (!shouldShowAreaTour(uid, activeArea)) return;
      const query = new URLSearchParams({ perfil: profile, next: returnTo });
      router.replace(`/onboarding?${query.toString()}` as any);
    };
    if (userId) { check(userId); return; }
    let cancelled = false;
    fetchAuthMe().then((data) => { if (!cancelled) check(data?.user?.id); }).catch(() => {});
    return () => { cancelled = true; };
  }, [activeArea, returnTo, router, userId]);

  return null;
}
