'use client';

import Link from 'next/link';
import { ContextSwitcher } from '@/components/ui/context-switcher';
import type { MeResponse } from './types';

interface DashboardHeaderProps {
  me: MeResponse;
  coachesCount?: number;
  athletesCount?: number;
  matchesCount?: number;
}

export function DashboardHeader({ me }: DashboardHeaderProps) {
  const isCtActive = me.ctStatus === 'ACTIVE';
  const showSwitcher = (me.availableContexts?.length ?? 0) > 1;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
      <div>
        <p className="text-sm text-telemetry-text-muted">
          Gestor: <span className="text-telemetry-text-primary font-medium">{me.user.name}</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showSwitcher && (
          <ContextSwitcher
            activeContextId={me.activeContextId}
            availableContexts={me.availableContexts}
          />
        )}
        <Link
          href={'/onboarding?replay=1&perfil=GESTOR&next=/clube/gestor' as any}
          data-compact="true"
          className="inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold border border-telemetry-blue/40 bg-telemetry-blue/10 text-telemetry-blue-light hover:bg-telemetry-blue/20 transition-colors"
        >
          ↻ Tour guiado
        </Link>
        <span className={`inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold ${isCtActive ? 'bg-telemetry-volt/20 text-telemetry-volt' : 'bg-telemetry-alert/20 text-telemetry-alert'}`}>
          {isCtActive ? 'Clube Ativo' : 'Clube Pendente'}
        </span>
      </div>
    </div>
  );
}
