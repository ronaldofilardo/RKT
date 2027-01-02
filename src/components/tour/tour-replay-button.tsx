'use client';

import Link from 'next/link';
import { onboardingProfileForArea } from '@/lib/onboarding';

interface TourReplayButtonProps {
  area?: string | null;
  next: string;
}

export function TourReplayButton({ area, next }: TourReplayButtonProps) {
  const profile = onboardingProfileForArea(area);
  if (!profile) return null;
  const query = new URLSearchParams({ replay: '1', perfil: profile, next });
  return (
    <Link
      href={`/onboarding?${query.toString()}` as any}
      className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg text-xs font-semibold border border-telemetry-blue/40 bg-telemetry-blue/10 text-telemetry-blue-light hover:bg-telemetry-blue/20 transition-colors"
    >
      ↻ Tour guiado
    </Link>
  );
}
