'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { appPath } from '@/core/access/app-path.logic';
import { TourReplayButton } from '@/components/tour/tour-replay-button';

interface GuardianHeaderActionsProps {
  canOperate: boolean;
  onAddDependent: () => void;
}

export function GuardianHeaderActions({ canOperate, onAddDependent }: GuardianHeaderActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <TourReplayButton area="RESPONSAVEL" next="/responsavel" />
      {canOperate && (
        <Link
          href={appPath('RESPONSAVEL', '/atletas') as Route}
          className="px-3.5 py-2 rounded-lg border border-telemetry-border/25 bg-telemetry-card hover:bg-telemetry-elevated text-telemetry-text-primary text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
        >
          Meus Atletas
        </Link>
      )}
      <button
        type="button"
        onClick={onAddDependent}
        className="px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
      >
        + Adicionar dependente
      </button>
    </div>
  );
}
