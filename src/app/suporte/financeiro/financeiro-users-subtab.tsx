'use client';

import React, { useState, useEffect, useMemo } from 'react';
import type { FinancialUserItem } from './financeiro-types';
import { FinanceiroUserRow } from './financeiro-user-row';
import {
  FinanceiroUsersFilters,
  matchesFinancialUserFilter,
  type FinancialUserFilterStatus,
} from './financeiro-users-filters';

export function FinanceiroUsersSubtab() {
  const [users, setUsers] = useState<FinancialUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FinancialUserFilterStatus>('TODOS');

  useEffect(() => {
    fetch('/api/suporte/financeiro/users')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUsers(data?.items || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => users.filter((u) => matchesFinancialUserFilter(u, search, statusFilter)),
    [users, search, statusFilter],
  );

  return (
    <div className="space-y-4">
      <FinanceiroUsersFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-telemetry-border/20 bg-telemetry-elevated/60 text-[11px] uppercase tracking-wider text-telemetry-text-muted">
              <th className="p-3">Usuário</th>
              <th className="p-3">Perfil</th>
              <th className="p-3">Status / Cota</th>
              <th className="p-3">Plano</th>
              <th className="p-3">Forma Pagto</th>
              <th className="p-3">Mensalidade</th>
              <th className="p-3">Vencimento</th>
              <th className="p-3">Reajuste previsto</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="p-6 text-center text-sm text-telemetry-text-muted">Carregando usuários...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="p-6 text-center text-sm text-telemetry-text-muted">Nenhum usuário encontrado com os filtros selecionados.</td></tr>
            ) : (
              filtered.map((user) => (
                <FinanceiroUserRow
                  key={user.id}
                  user={user}
                  onReajusteNotified={(subId, notifiedAt) =>
                    setUsers((prev) =>
                      prev.map((u) =>
                        u.subscriptionId === subId ? { ...u, adjustmentUrgency: 'NOTIFIED', reajusteNotifiedAt: notifiedAt } : u,
                      ),
                    )
                  }
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
