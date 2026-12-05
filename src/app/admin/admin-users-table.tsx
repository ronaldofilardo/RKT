'use client';

import { useMemo, useState } from 'react';
import type { AdminUser } from '@/services/adminClient';
import { AdminUserRow } from './admin-user-row';
import { AdminUsersSummary } from './admin-users-summary';
import { AdminUsersFilters, type AdminUserStatusFilter } from './admin-users-filters';

type SortField = 'name' | 'cpf' | 'club' | null;
type SortDirection = 'asc' | 'desc';

interface AdminUsersTableProps {
  users: AdminUser[];
  editingUser: string | null;
  newRole: string;
  togglingExemptUserId?: string | null;
  setNewRole: (v: string) => void;
  setEditingUser: (v: string | null) => void;
  updateUserRole: (userId: string) => Promise<void>;
  removeUserAccount: (u: AdminUser) => void;
  onToggleBillingExempt?: (u: AdminUser) => void;
  onRefresh?: () => void;
}

function matchesStatusFilter(u: AdminUser, filter: AdminUserStatusFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'BLOCKED_CLUB') {
    return u.accessStatus === 'CLUB_CLOSED_BLOCKED' || u.accessStatus === 'CLUB_SUSPENDED_BLOCKED' || u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT';
  }
  if (filter === 'PERSONAL_KEPT') return u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT' || u.accessStatus === 'COACH_CANCELED_PERSONAL_KEPT';
  if (filter === 'PAST_DUE') return u.accessStatus === 'PAST_DUE';
  if (filter === 'INACTIVE') return u.accessStatus === 'USER_INACTIVE';
  return Boolean(u.billingExempt);
}

/** Tabela de usuários cadastrados com distribuição compacta sem rolagem horizontal. */
export function AdminUsersTable({
  users, editingUser, newRole, togglingExemptUserId,
  setNewRole, setEditingUser, updateUserRole, removeUserAccount, onToggleBillingExempt, onRefresh,
}: AdminUsersTableProps) {
  const [sortState, setSortState] = useState<{ field: SortField; direction: SortDirection }>({ field: null, direction: 'asc' });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>('ALL');
  const [profileFilter, setProfileFilter] = useState('ALL');

  const profiles = useMemo(() => Array.from(new Set(users.map((u) => u.profile || u.role).filter(Boolean))).sort(), [users]);

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = users.filter((u) => {
      if (!matchesStatusFilter(u, statusFilter)) return false;
      if (profileFilter !== 'ALL' && (u.profile || u.role) !== profileFilter) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.cpf ?? '').includes(q) || (u.club ?? '').toLowerCase().includes(q);
    });
    if (!sortState.field) return filtered;
    const field = sortState.field;
    return [...filtered].sort((a, b) => {
      const aVal = field === 'name' ? a.name.toLowerCase() : (a[field] || '');
      const bVal = field === 'name' ? b.name.toLowerCase() : (b[field] || '');
      return aVal < bVal ? (sortState.direction === 'asc' ? -1 : 1) : aVal > bVal ? (sortState.direction === 'asc' ? 1 : -1) : 0;
    });
  }, [users, search, statusFilter, profileFilter, sortState.field, sortState.direction]);

  const handleSort = (field: SortField) => setSortState((p) => ({ field, direction: p.field === field && p.direction === 'asc' ? 'desc' : 'asc' }));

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
        <div className="overflow-hidden">
          <table className="w-full table-fixed text-xs text-telemetry-text-primary">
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
                  key={u.id} user={u} editingUser={editingUser} newRole={newRole} togglingExempt={togglingExemptUserId === u.id}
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
