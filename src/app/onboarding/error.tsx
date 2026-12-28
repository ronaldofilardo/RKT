'use client';

import { SegmentError } from '@/components/ui/segment-error';

export default function OnboardingError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SegmentError error={error} reset={reset} context="ONBOARDING" title="Não foi possível carregar o onboarding" />;
}
