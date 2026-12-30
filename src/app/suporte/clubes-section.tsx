'use client';

import { useState } from 'react';
import type { TrainingCenter, CtStatusFilter, MembershipItem, UserItem } from './types';
import { ClubeCard } from './clube-card';
import { ClubeDetailsDrawer } from './clube-details-drawer';
import { useClubeGestorActions } from './use-clube-gestor-actions';
import { ClubeGestorModals } from './clube-gestor-modals';
import { OrphanGestoresSection, groupGestoresByClub } from './orphan-gestores-section';

interface ClubesSectionProps {
  clubs: TrainingCenter[];
  memberships?: MembershipItem[];
  users?: UserItem[];
  filter: CtStatusFilter;
  onFilterChange: (filter: CtStatusFilter) => void;
  onSuspend: (ctId: string) => void;
  onReactivate: (ctId: string) => void;
  onEditClub: (ct: TrainingCenter) => void;
  onConfirmClosure: (ct: TrainingCenter) => void;
  onRejectClosure: (ct: TrainingCenter) => void;
  onEditUser?: (userId: string, data: any) => Promise<void>;
  onRefresh?: () => void;
}

export function ClubesSection({
  clubs, memberships = [], users = [], filter, onFilterChange,
  onSuspend, onReactivate, onEditClub, onConfirmClosure, onRejectClosure,
  onEditUser = async () => undefined, onRefresh,
}: ClubesSectionProps) {
  const [drawerClubId, setDrawerClubId] = useState<string | null>(null);
  const gestorActions = useClubeGestorActions(onRefresh);
  const filtered = clubs.filter((c) => (
    filter === 'ALL' ? true : filter === 'PENDING_CLOSURE' ? c.closureStatus === 'PENDING' : c.status === filter
  ));
  const { byClub, orphans } = groupGestoresByClub(clubs, memberships, users);
  const drawerClub = drawerClubId ? clubs.find((c) => c.id === drawerClubId) ?? null : null;
  const statuses: Array<{ key: CtStatusFilter; label: string }> = [
    { key: 'ACTIVE', label: 'Ativos' },
    { key: 'SUSPENDED', label: 'Bloqueados' },
    { key: 'PENDING_CLOSURE', label: `Encerrando (${clubs.filter((c) => c.closureStatus === 'PENDING').length})` },
    { key: 'ALL', label: 'Todos' },
  ];

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Gestão de Academias</h2>
        <p className="text-xs text-telemetry-text-muted">Clique em uma academia para ver seus gestores e atletas vinculados</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s.key}
            onClick={() => onFilterChange(s.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              filter === s.key
                ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold'
                : 'border-telemetry-border/20 text-telemetry-text-muted hover:bg-telemetry-elevated hover:text-telemetry-text-primary'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 px-4 py-8 text-center text-telemetry-text-muted text-sm">
          Nenhum clube encontrado nesta categoria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ct) => (
            <ClubeCard
              key={ct.id} club={ct} gestoresCount={(byClub.get(ct.id) ?? []).length}
              onOpenDrawer={(selected) => setDrawerClubId(selected.id)}
              onSuspend={onSuspend} onReactivate={onReactivate} onEditClub={onEditClub}
              onConfirmClosure={onConfirmClosure} onRejectClosure={onRejectClosure}
            />
          ))}
        </div>
      )}
      <OrphanGestoresSection
        gestores={orphans} onEdit={gestorActions.setEditingUser}
        onRevokeSessions={gestorActions.setRevokeTarget}
        onGenerateLink={(u) => void gestorActions.handleGenerateLink(u)}
      />
      <ClubeDetailsDrawer
        club={drawerClub} gestores={drawerClub ? byClub.get(drawerClub.id) ?? [] : []}
        onClose={() => setDrawerClubId(null)} onEditGestor={gestorActions.setEditingUser}
        onRevokeGestorSessions={gestorActions.setRevokeTarget}
        onGenerateGestorLink={(u) => void gestorActions.handleGenerateLink(u)}
        onRefresh={onRefresh}
      />
      <ClubeGestorModals actions={gestorActions} onEditUser={onEditUser} />
    </div>
  );
}
