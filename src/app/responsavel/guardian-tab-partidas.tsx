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
            Partidas do Menor (Supervisão)
          </h2>
          <p className="text-xs text-telemetry-text-muted">
            Histórico das partidas que o menor participou, quem anotou e status.
          </p>
        </div>

        {canCreateMatch && (
          <Link
            href={appPath('RESPONSAVEL', '/match/new') as Route}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-telemetry-blue text-white px-3 py-2 rounded-lg hover:bg-telemetry-blue/90 shadow transition-colors self-start sm:self-auto"
          >
            <span>🎾</span> Anotar partida
          </Link>
        )}
      </div>

      <DependentMatchesList matches={matches} loading={loading} canCreateMatch={canCreateMatch} currentUserId={currentUserId} />
    </div>
  );
}
