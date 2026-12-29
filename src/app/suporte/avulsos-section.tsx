'use client';

import { useMemo, useState } from 'react';
import type { MembershipItem, UserItem } from './types';
import { AvulsoUsersTable } from './avulso-users-table';
import { splitAvulsos, type AvulsosFilter } from './avulsos-logic';
import { SuporteIndependentesFilters } from './suporte-independentes-filters';
import { GerenciarIsencaoModal } from './gerenciar-isencao-modal';

interface AvulsosSectionProps {
  users: UserItem[];
  memberships: MembershipItem[];
}

export function AvulsosSection({ users, memberships }: AvulsosSectionProps) {
  const [filter, setFilter] = useState<AvulsosFilter>('ATLETAS_INDEPENDENTES');
  const [exemptionUser, setExemptionUser] = useState<UserItem | null>(null);
  const groups = useMemo(() => splitAvulsos(users, memberships), [users, memberships]);
  const counts: Record<AvulsosFilter, number> = {
    ATLETAS_INDEPENDENTES: groups.atletasComConta.length,
    RESPONSAVEIS: groups.responsaveis.length,
    TREINADORES: groups.treinadores.length,
  };

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Contas PF</h2>
        <p className="text-xs text-telemetry-text-muted">
          Contas de pessoa física da plataforma: Atletas Independentes, Responsáveis e Treinadores Particulares.
        </p>
      </div>

      <SuporteIndependentesFilters filter={filter} counts={counts} onSelect={setFilter} />

      {filter === 'ATLETAS_INDEPENDENTES' && (
        <AvulsoUsersTable
          users={groups.atletasComConta}
          title="Atletas Independentes"
          emptyMessage="Nenhum atleta independente encontrado."
          onManageExemption={setExemptionUser}
        />
      )}
      {filter === 'RESPONSAVEIS' && (
        <AvulsoUsersTable
          users={groups.responsaveis}
          title="Responsáveis"
          emptyMessage="Nenhum responsável encontrado."
          onManageExemption={setExemptionUser}
        />
      )}
      {filter === 'TREINADORES' && (
        <AvulsoUsersTable
          users={groups.treinadores}
          title="Treinadores Particulares"
          emptyMessage="Nenhum treinador particular encontrado."
          onManageExemption={setExemptionUser}
        />
      )}

      {exemptionUser && (
        <GerenciarIsencaoModal
          open={Boolean(exemptionUser)}
          onOpenChange={(open) => !open && setExemptionUser(null)}
          targetType="USER"
          targetId={exemptionUser.id}
          targetName={exemptionUser.name}
        />
      )}
    </div>
  );
}
