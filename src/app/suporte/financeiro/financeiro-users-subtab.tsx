'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { FinancialUserItem } from './financeiro-types';
import { FinanceiroUserRow } from './financeiro-user-row';
import { fetchFinancialUsers } from './financeiro.api';
import { FinanceiroUsersOverlays } from './financeiro-users-overlays';
import {
  FinanceiroUsersFilters,
  matchesFinancialUserFilter,
  type FinancialUserFilterStatus,
  type FinancialUserProfileFilter,
} from './financeiro-users-filters';

export function FinanceiroUsersSubtab() {
  const [users, setUsers] = useState<FinancialUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FinancialUserFilterStatus>('TODOS');
  const [profileFilter, setProfileFilter] = useState<FinancialUserProfileFilter>('TODOS');
  const [inspectUser, setInspectUser] = useState<FinancialUserItem | null>(null);
  const [exemptionUser, setExemptionUser] = useState<FinancialUserItem | null>(null);

  const loadUsers = useCallback(() => {
    void fetchFinancialUsers().then(setUsers).finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const filtered = useMemo(
    () => users.filter((u) => matchesFinancialUserFilter(u, search, statusFilter, profileFilter)),
    [users, search, statusFilter, profileFilter],
  );

  return (
    <div className="space-y-4">
      <FinanceiroUsersFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        profileFilter={profileFilter}
        onProfileFilterChange={setProfileFilter}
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
              <th className="p-3">Reajuste / Ações</th>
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
                  onInspectExemption={setInspectUser}
                  onManageExemption={setExemptionUser}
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

      <FinanceiroUsersOverlays
        inspectUser={inspectUser}
        manageUser={exemptionUser}
        onCloseInspect={() => setInspectUser(null)}
        onCloseManage={() => setExemptionUser(null)}
        onSwitchToManage={(u) => { setInspectUser(null); setExemptionUser(u); }}
        onChanged={loadUsers}
      />
    </div>
  );
}
