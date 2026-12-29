'use client';

import { useMemo, useState } from 'react';
import type { ExternalAthlete, ExternalClub, MembershipItem, UserItem } from './types';
import { AvulsoUsersTable } from './avulso-users-table';
import { ExternosAthletesTable } from './externos-athletes-table';
import { ExternosClubsTable } from './externos-clubs-table';
import { readInitialAvulsosFilter, splitAvulsos, type AvulsosFilter } from './avulsos-logic';
import { SuporteIndependentesFilters } from './suporte-independentes-filters';

interface AvulsosSectionProps {
  athletes: ExternalAthlete[];
  clubs: ExternalClub[];
  totalAthletes: number;
  totalClubs: number;
  users: UserItem[];
  memberships: MembershipItem[];
}

export function AvulsosSection({
  athletes, clubs, totalAthletes, totalClubs, users, memberships,
}: AvulsosSectionProps) {
  const [filter, setFilter] = useState<AvulsosFilter>(() => readInitialAvulsosFilter());
  const groups = useMemo(
    () => splitAvulsos(athletes, users, memberships),
    [athletes, users, memberships],
  );
  const counts: Record<AvulsosFilter, number> = {
    ATLETAS_INDEPENDENTES: groups.atletasComConta.length,
    ATLETAS_AVULSOS: totalAthletes,
    TREINADORES: groups.treinadores.length,
    ANOTADORES: groups.espectadores.length,
  };

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Independentes & Atletas Avulsos</h2>
        <p className="text-xs text-telemetry-text-muted">
          Contas próprias sem Academia (Atletas Independentes, Treinadores Particulares e Anotadores) separadas dos Atletas Avulsos sem conta.
        </p>
      </div>

      <SuporteIndependentesFilters filter={filter} counts={counts} onSelect={setFilter} />

      {filter === 'ATLETAS_INDEPENDENTES' && (
        <AvulsoUsersTable
          users={groups.atletasComConta}
          title="Atletas Independentes (com conta, sem clube)"
          emptyMessage="Nenhum atleta independente encontrado."
        />
      )}
      {filter === 'ATLETAS_AVULSOS' && (
        <>
          <ExternosAthletesTable athletes={athletes} total={totalAthletes} />
          <ExternosClubsTable clubs={clubs} athletes={athletes} total={totalClubs} />
        </>
      )}
      {filter === 'TREINADORES' && (
        <AvulsoUsersTable users={groups.treinadores} emptyMessage="Nenhum treinador particular encontrado." />
      )}
      {filter === 'ANOTADORES' && (
        <AvulsoUsersTable users={groups.espectadores} emptyMessage="Nenhum anotador independente encontrado." />
      )}
    </div>
  );
}
