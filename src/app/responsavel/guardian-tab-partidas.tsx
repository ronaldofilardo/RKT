'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { appPath } from '@/core/access/app-path.logic';
import { fetchAuthMe } from '@/lib/auth-me-client';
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-telemetry-text-primary">
            Partidas da Família e Dependentes
          </h2>
          <p className="text-xs text-telemetry-text-muted">
            Histórico de partidas dos dependentes e beneficiários da conta, anotadores e status.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] font-medium text-telemetry-blue bg-telemetry-blue/10 border border-telemetry-blue/30 px-2.5 py-1 rounded-lg">
            {canCreateMatch ? 'Supervisão e Anotação' : 'Acompanhamento'}
          </span>
          {canCreateMatch && (
            <Link
              href={appPath('RESPONSAVEL', '/match/new') as Route}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-telemetry-blue text-white px-3 py-2 rounded-lg hover:bg-telemetry-blue/90 shadow transition-colors"
            >
              <span>🎾</span> Anotar partida
            </Link>
          )}
        </div>
      </div>

      <DependentMatchesList matches={matches} loading={loading} currentUserId={currentUserId} />
    </div>
  );
}
