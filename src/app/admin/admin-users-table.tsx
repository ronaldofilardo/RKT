'use client';

import { useMemo, useState } from 'react';
import type { AdminUser } from '@/services/adminClient';
import { AdminUserRow } from './admin-user-row';
import { AdminUsersSummary } from './admin-users-summary';
import { AdminUsersFilters, type AdminUserStatusFilter } from './admin-users-filters';
import {
  filterAndSortAdminUsers,
  type AdminUsersSortDirection,
  type AdminUsersSortField,
} from './admin-users-table.logic';

interface AdminUsersTableProps {
  users: AdminUser[];
  editingUser: string | null;
  newRole: string;
  savingRoleUserId?: string | null;
  togglingExemptUserId?: string | null;
  setNewRole: (v: string) => void;
  setEditingUser: (v: string | null) => void;
  updateUserRole: (userId: string) => Promise<void>;
  removeUserAccount: (u: AdminUser) => void;
  onToggleBillingExempt?: (u: AdminUser) => void;
  onRefresh?: () => void;
}

/** Tabela de usuários cadastrados com rolagem horizontal segura em telas estreitas. */
export function AdminUsersTable({
  users, editingUser, newRole, savingRoleUserId, togglingExemptUserId,
  setNewRole, setEditingUser, updateUserRole, removeUserAccount, onToggleBillingExempt, onRefresh,
}: AdminUsersTableProps) {
  const [sortState, setSortState] = useState<{ field: AdminUsersSortField; direction: AdminUsersSortDirection }>({ field: null, direction: 'asc' });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>('ALL');
  const [profileFilter, setProfileFilter] = useState('ALL');

  const profiles = useMemo(() => Array.from(new Set(users.map((u) => u.profile || u.role).filter(Boolean))).sort(), [users]);

  const visibleUsers = useMemo(
    () => filterAndSortAdminUsers(users, search, statusFilter, profileFilter, sortState),
    [users, search, statusFilter, profileFilter, sortState],
  );

  const handleSort = (field: AdminUsersSortField) => setSortState((p) => ({ field, direction: p.field === field && p.direction === 'asc' ? 'desc' : 'asc' }));

  return (
    <div className="mt-6">
      <AdminUsersSummary users={users} />
      <AdminUsersFilters
        search={search} onSearchChange={setSearch} statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter} profileFilter={profileFilter} onProfileFilterChange={setProfileFilter} profiles={profiles}
      />
      <div className="bg-telemetry-card rounded-lg shadow-sm border border-telemetry-border/20 overflow-hidden text-telemetry-text-primary">
        <div className="px-4 py-3 border-b border-telemetry-border/20 bg-telemetry-elevated/50 flex justify-between items-center">
          <h3 className="text-base font-bold text-telemetry-text-primary">Usuários Cadastrados ({visibleUsers.length})</h3>
          {onRefresh && (
            <button type="button" onClick={onRefresh} className="px-2.5 py-1 rounded text-xs font-medium bg-telemetry-elevated text-telemetry-text-primary hover:bg-telemetry-blue/20 transition-colors">
              Atualizar
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed text-xs text-telemetry-text-primary">
            <thead className="bg-telemetry-elevated/30 text-telemetry-text-muted border-b border-telemetry-border/20">
              <tr>
                <th className="w-[14%] text-left px-2.5 py-2.5 font-semibold cursor-pointer select-none" onClick={() => handleSort('name')}>Nome</th>
                <th className="w-[21%] text-left px-2.5 py-2.5 font-semibold cursor-pointer select-none" onClick={() => handleSort('cpf')}>Email / CPF</th>
                <th className="w-[13%] text-left px-2.5 py-2.5 font-semibold">Perfil</th>
                <th className="w-[11%] text-left px-2.5 py-2.5 font-semibold cursor-pointer select-none" onClick={() => handleSort('club')}>Clube</th>
                <th className="w-[15%] text-left px-2.5 py-2.5 font-semibold">Situação</th>
                <th className="w-[9%] text-left px-2.5 py-2.5 font-semibold">Cobrança</th>
                <th className="w-[17%] text-right px-2.5 py-2.5 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/10">
              {visibleUsers.map((u) => (
                <AdminUserRow
                  key={u.id} user={u} editingUser={editingUser} newRole={newRole} savingRole={savingRoleUserId === u.id} togglingExempt={togglingExemptUserId === u.id}
                  setNewRole={setNewRole} setEditingUser={setEditingUser} updateUserRole={updateUserRole} removeUserAccount={removeUserAccount} onToggleBillingExempt={onToggleBillingExempt}
                />
              ))}
              {visibleUsers.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-xs text-telemetry-text-muted">Nenhum usuário encontrado para os filtros aplicados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
