'use client';

import { useEffect, useMemo, useState } from 'react';
import type { TrainingCenter, UserItem } from './types';
import { ClubeGestorItemRow, type GestorEntry } from './clube-gestor-item';
import { resolveClubBadge } from './clube-card';
import { useClubAthletes } from './use-club-athletes';
import { ClubeDrawerAthletesList } from './clube-drawer-athletes-list';
import { ClubeDrawerGuardiansList } from './clube-drawer-guardians-list';
import { groupClubGuardians } from './clubes.api';
import { GerenciarIsencaoModal } from './gerenciar-isencao-modal';

interface ClubeDetailsDrawerProps {
  club: TrainingCenter | null;
  gestores: GestorEntry[];
  onClose: () => void;
  onEditGestor: (user: UserItem) => void;
  onRevokeGestorSessions: (user: UserItem) => void;
  onGenerateGestorLink: (user: UserItem) => void;
  onRefresh?: () => void;
}

export function ClubeDetailsDrawer({
  club, gestores, onClose, onEditGestor, onRevokeGestorSessions, onGenerateGestorLink, onRefresh,
}: ClubeDetailsDrawerProps) {
  const [exemptionOpen, setExemptionOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'geral' | 'responsaveis'>('geral');
  const athletesState = useClubAthletes(club?.id ?? null);
  const guardianGroups = useMemo(() => groupClubGuardians(athletesState.items), [athletesState.items]);

  useEffect(() => { setActiveTab('geral'); }, [club?.id]);
  useEffect(() => {
    if (!club) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [club, onClose]);

  if (!club) return null;
  const badge = resolveClubBadge(club);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Fechar painel lateral" onClick={onClose} className="fixed inset-0 bg-black/50 cursor-default" />
      <aside
        role="dialog" aria-modal="true" aria-label={`Detalhes de ${club.name}`}
        className="relative z-10 w-full max-w-lg bg-telemetry-base border-l border-telemetry-border/20 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-telemetry-border/20 pb-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-telemetry-text-primary">{club.name}</h3>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badge.className}`}>{badge.label}</span>
            </div>
            <p className="text-xs text-telemetry-text-muted">{club.legalName || '-'}</p>
            <p className="text-xs text-telemetry-text-muted font-sans tabular-nums">CNPJ: {club.cnpj || '-'}</p>
            <button type="button" onClick={() => setExemptionOpen(true)} className="mt-2 px-3 py-1 rounded-lg border border-telemetry-blue/40 text-xs font-semibold text-telemetry-blue hover:bg-telemetry-blue/10 transition-colors">
              Gerenciar Isenção
            </button>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar detalhes da academia" className="px-2.5 py-1 rounded-lg text-sm text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors">✕</button>
        </div>

        <div className="flex gap-2 border-b border-telemetry-border/20 pb-2" role="tablist" aria-label="Seções da academia">
          <button type="button" role="tab" aria-selected={activeTab === 'geral'} onClick={() => setActiveTab('geral')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeTab === 'geral' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>
            Geral
          </button>
          <button type="button" role="tab" aria-selected={activeTab === 'responsaveis'} onClick={() => setActiveTab('responsaveis')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeTab === 'responsaveis' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>
            Responsáveis ({guardianGroups.length})
          </button>
        </div>

        {activeTab === 'geral' ? (
          <>
            <section className="space-y-3">
              <h4 className="text-sm font-semibold text-telemetry-text-primary">Gestores ({gestores.length})</h4>
              <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 px-4 py-2 divide-y divide-telemetry-border/10">
                {gestores.length === 0 ? (
                  <p className="py-2 text-xs text-telemetry-text-muted">Nenhum gestor vinculado.</p>
                ) : (
                  gestores.map((entry) => (
                    <ClubeGestorItemRow key={entry.membership.id} entry={entry} club={club} onEdit={onEditGestor} onRevokeSessions={onRevokeGestorSessions} onGenerateLink={onGenerateGestorLink} />
                  ))
                )}
              </div>
            </section>
            <ClubeDrawerAthletesList state={athletesState} />
          </>
        ) : (
          <ClubeDrawerGuardiansList groups={guardianGroups} status={athletesState.status} errorMessage={athletesState.status === 'error' ? athletesState.message : undefined} />
        )}
        <GerenciarIsencaoModal open={exemptionOpen} onOpenChange={setExemptionOpen} targetType="CT" targetId={club.id} targetName={club.name} onChanged={onRefresh} />
      </aside>
    </div>
  );
}
