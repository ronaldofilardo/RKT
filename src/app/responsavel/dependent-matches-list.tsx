'use client';

import React, { useState } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { appPath } from '@/core/access/app-path.logic';
import { DependentMatchRow } from './dependent-match-row';
import type { GuardianDependentMatchItem } from '@/app/api/guardians/me/matches/matches-read.logic';

interface DependentMatchesListProps {
  matches: GuardianDependentMatchItem[];
  loading: boolean;
  currentUserId?: string | null;
  canAnnotate?: boolean;
}

export function DependentMatchesList({ matches, loading, currentUserId, canAnnotate = false }: DependentMatchesListProps) {
  const router = useRouter();
  const [annotatingId, setAnnotatingId] = useState<string | null>(null);
  const [annotateError, setAnnotateError] = useState<string | null>(null);

  const handleAnnotate = async (targetId: string) => {
    setAnnotatingId(targetId);
    setAnnotateError(null);
    try {
      const res = await fetch(`/api/matches/${targetId}/annotate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'resolve' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.matchId) {
        setAnnotateError(json.message || 'Não foi possível iniciar a anotação.');
        return;
      }
      router.push(appPath('RESPONSAVEL', `/match/${json.matchId}/scoring`) as Route);
    } finally {
      setAnnotatingId(null);
    }
  };

  return (
    <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl p-4 sm:p-5 space-y-4">
      {annotateError && (
        <div role="alert" className="p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-xs text-telemetry-error">
          {annotateError}
        </div>
      )}
      {loading ? (
        <div className="text-center py-6 text-xs text-telemetry-text-muted">Carregando partidas...</div>
      ) : matches.length === 0 ? (
        <div className="text-center py-8 text-telemetry-text-muted space-y-2">
          <p className="text-sm font-medium">Nenhuma partida registrada para os dependentes ou beneficiários até o momento.</p>
          <p className="text-xs">Assim que você, um membro da família, o clube ou treinador agendar um jogo, ele aparecerá aqui.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <DependentMatchRow
              key={m.id}
              match={m}
              isOwn={Boolean(currentUserId && m.createdByUserId === currentUserId)}
              canAnnotate={canAnnotate}
              annotatingId={annotatingId}
              onAnnotate={(targetId) => { void handleAnnotate(targetId); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
