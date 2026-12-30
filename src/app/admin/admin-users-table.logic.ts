import type { AdminUser } from '@/services/adminClient';
import { digitsOnly, normalizeSearchText } from '@/lib/validators/postel';
import type { AdminUserStatusFilter } from './admin-users-filters';

export type AdminUsersSortField = 'name' | 'cpf' | 'club' | null;
export type AdminUsersSortDirection = 'asc' | 'desc';

export function matchesAdminUserStatusFilter(u: AdminUser, filter: AdminUserStatusFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'BLOCKED_CLUB') {
    return (
      u.accessStatus === 'CLUB_CLOSED_BLOCKED' ||
      u.accessStatus === 'CLUB_SUSPENDED_BLOCKED' ||
      u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT'
    );
  }
  if (filter === 'PERSONAL_KEPT') {
    return u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT' || u.accessStatus === 'COACH_CANCELED_PERSONAL_KEPT';
  }
  if (filter === 'PAST_DUE') return u.accessStatus === 'PAST_DUE';
  if (filter === 'INACTIVE') return u.accessStatus === 'USER_INACTIVE';
  return Boolean(u.billingExempt);
}

export function filterAndSortAdminUsers(
  users: AdminUser[],
  search: string,
  statusFilter: AdminUserStatusFilter,
  profileFilter: string,
  sortState: { field: AdminUsersSortField; direction: AdminUsersSortDirection },
): AdminUser[] {
  const q = normalizeSearchText(search);
  const qDigits = digitsOnly(search);
  const filtered = users.filter((u) => {
    if (!matchesAdminUserStatusFilter(u, statusFilter)) return false;
    if (profileFilter !== 'ALL' && (u.profile || u.role) !== profileFilter) return false;
    if (!q) return true;
    return (
      normalizeSearchText(u.name).includes(q) ||
      normalizeSearchText(u.email).includes(q) ||
      normalizeSearchText(u.club ?? '').includes(q) ||
      (qDigits.length > 0 && digitsOnly(u.cpf ?? '').includes(qDigits))
    );
  });
  if (!sortState.field) return filtered;
  const field = sortState.field;
  return [...filtered].sort((a, b) => {
    const aVal = field === 'name' ? a.name.toLowerCase() : (a[field] || '');
    const bVal = field === 'name' ? b.name.toLowerCase() : (b[field] || '');
    return aVal < bVal ? (sortState.direction === 'asc' ? -1 : 1) : aVal > bVal ? (sortState.direction === 'asc' ? 1 : -1) : 0;
  });
}
