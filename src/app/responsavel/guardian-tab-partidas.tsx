'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { appPath } from '@/core/access/app-path.logic';
import { fetchAuthMe } from '@/lib/auth-me-client';
import { NavIcon } from '@/components/ui/nav-icons';
import { DependentMatchesList } from './dependent-matches-list';
import type { GuardianDependentMatchItem } from '@/app/api/guardians/me/matches/matches-read.logic';

interface TabPartidasProps {
  matches: GuardianDependentMatchItem[];
  loading: boolean;
  canCreateMatch: boolean;
}

export function GuardianTabPartidas({ matches, loading, canCreateMatch }: TabPartidasProps) {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAuthMe()
      .then((me) => { if (active && me?.user?.id) setCurrentUserId(me.user.id); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const pendingDesignatedCount = matches.filter(
    (m) => m.isDesignatedToMe && !m.myAnnotationId && m.state !== 'FINISHED' && m.state !== 'CANCELLED',
  ).length;

  return (
    <div className="space-y-4">
      {pendingDesignatedCount > 0 && (
        <div role="status" className="rounded-lg border border-telemetry-blue/30 bg-telemetry-blue/10 px-3.5 py-2.5 text-xs font-medium text-telemetry-blue">
          Você foi designado para anotar {pendingDesignatedCount} partida(s) abaixo.
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-telemetry-text-primary">
            Partidas da Família e Dependentes
          </h2>
          <p className="text-xs text-telemetry-text-muted">
            Histórico de partidas dos dependentes e beneficiários da conta, anotadores e status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto max-w-full">
          <span className="text-xs font-medium text-telemetry-blue bg-telemetry-blue/10 border border-telemetry-blue/30 px-2.5 py-1 rounded-lg max-w-full">
            {canCreateMatch ? 'Supervisão e Anotação' : 'Acompanhamento'}
          </span>
          {canCreateMatch && (
            <>
              <Link
                href={appPath('RESPONSAVEL', '/partidas-publicas') as Route}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] text-xs font-medium border border-telemetry-border/25 bg-telemetry-card text-telemetry-text-primary px-3 py-2 rounded-lg hover:bg-telemetry-elevated transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
              >
                Partidas públicas
              </Link>
              <Link
                href={appPath('RESPONSAVEL', '/match/new') as Route}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] text-xs font-semibold bg-telemetry-blue text-white px-3.5 py-2 rounded-lg hover:bg-telemetry-blue/90 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
              >
                <NavIcon itemKey="tennis" className="h-3.5 w-3.5 shrink-0" /> Nova partida
              </Link>
            </>
          )}
        </div>
      </div>

      <DependentMatchesList matches={matches} loading={loading} currentUserId={currentUserId} canAnnotate={canCreateMatch} />
    </div>
  );
}
