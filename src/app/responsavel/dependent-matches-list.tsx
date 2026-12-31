'use client';

import React from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { appPath } from '@/core/access/app-path.logic';
import { NavIcon } from '@/components/ui/nav-icons';
import type { GuardianDependentMatchItem } from '@/app/api/guardians/me/matches/matches-read.logic';

interface DependentMatchesListProps {
  matches: GuardianDependentMatchItem[];
  loading: boolean;
  currentUserId?: string | null;
}

const VISIBILITY_LABEL: Record<string, string> = { PUBLIC: 'Pública', CIRCLE: 'Círculo', PRIVATE: 'Privada' };

function stateBadge(state: string) {
  switch (state) {
    case 'IN_PROGRESS':
      return <span className="px-2 py-0.5 rounded text-xs font-bold bg-telemetry-volt/20 text-telemetry-volt border border-telemetry-volt/40 animate-pulse">Em Andamento</span>;
    case 'FINISHED':
      return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Concluída</span>;
    case 'CANCELLED':
      return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">Cancelada</span>;
    case 'SCHEDULED':
    default:
      return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">Agendada</span>;
  }
}

export function DependentMatchesList({ matches, loading, currentUserId }: DependentMatchesListProps) {
  return (
    <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl p-4 sm:p-5 space-y-4">
      {loading ? (
        <div className="text-center py-6 text-xs text-telemetry-text-muted">Carregando partidas...</div>
      ) : matches.length === 0 ? (
        <div className="text-center py-8 text-telemetry-text-muted space-y-2">
          <p className="text-sm font-medium">Nenhuma partida registrada para os dependentes ou beneficiários até o momento.</p>
          <p className="text-xs">Assim que você, um membro da família, o clube ou treinador agendar um jogo, ele aparecerá aqui.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => {
            const isOwn = Boolean(currentUserId && m.createdByUserId === currentUserId);
            return (
              <div key={m.id} className="p-3.5 bg-telemetry-elevated border border-telemetry-border/20 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-sm font-bold text-telemetry-text-primary min-w-0">
                    {m.dependentName} <span className="text-telemetry-text-muted font-normal text-xs">vs</span> {m.opponentName}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-telemetry-card text-telemetry-text-muted border border-telemetry-border/20">
                      {VISIBILITY_LABEL[m.visibility] ?? 'Privada'}
                    </span>
                    {stateBadge(m.state)}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-telemetry-text-muted">
                  <div className="flex items-center gap-1.5"><NavIcon itemKey="user" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Criado por:</span> {m.createdByName}</span></div>
                  <div className="flex items-center gap-1.5"><NavIcon itemKey="edit" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Anotador:</span> {m.annotatorName}</span></div>
                  <div className="flex items-center gap-1.5"><NavIcon itemKey="calendar" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Data:</span> {new Date(m.scheduledAt ?? m.createdAt).toLocaleDateString('pt-BR')}</span></div>
                </div>
                {(m.trainingCenterName || isOwn) && (
                  <div className="text-xs text-telemetry-text-muted border-t border-telemetry-border/15 pt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">{m.trainingCenterName ? <><NavIcon itemKey="building" className="h-3.5 w-3.5 shrink-0" />Academia: <strong className="text-telemetry-text-primary">{m.trainingCenterName}</strong></> : null}</span>
                    {isOwn && (
                      <div className="flex items-center gap-3">
                        {m.state !== 'FINISHED' && m.state !== 'CANCELLED' && (
                          <Link href={appPath('RESPONSAVEL', `/match/${m.id}/scoring`) as Route} className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-semibold text-telemetry-blue hover:underline whitespace-nowrap">Continuar anotação</Link>
                        )}
                        <Link href={appPath('RESPONSAVEL', `/match/${m.id}/report`) as Route} className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-medium text-telemetry-text-primary hover:underline whitespace-nowrap">Ver relatório</Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
