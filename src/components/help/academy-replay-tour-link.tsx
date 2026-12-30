'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { ReplayIcon } from './help-icons';

interface AcademyReplayTourLinkProps {
  onNavigate?: () => void;
}

export function AcademyReplayTourLink({ onNavigate }: AcademyReplayTourLinkProps) {
  return (
    <div className="border-t border-telemetry-border/20 pt-4">
      <Link
        href={'/onboarding?replay=1' as Route}
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-telemetry-blue-light hover:bg-telemetry-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
      >
        <ReplayIcon />
        <span>Rever tour guiado</span>
      </Link>
    </div>
  );
}
