'use client';

import { useState, useCallback } from 'react';
import type { AdminUser } from '@/services/adminClient';
import {
  fetchAdminUsersList,
  submitAdminUserBillingExempt,
  submitAdminUserDelete,
  submitAdminUserRoleUpdate,
} from './admin-page.logic';
import { useAdminPageSession } from './use-admin-page-session';

/** Estado e ações da página de administração de usuários. */
export function useAdminPage() {
  const [showUsers, setShowUsers] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [newRole, setNewRole] = useState('');
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [savingRoleUserId, setSavingRoleUserId] = useState<string | null>(null);
  const [togglingExemptUserId, setTogglingExemptUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      setUsers(await fetchAdminUsersList());
    } catch {
      setError('Erro ao carregar usuários');
    }
  }, []);

  const session = useAdminPageSession(loadUsers);

  const updateUserRole = async (userId: string) => {
    if (!newRole || savingRoleUserId) return;
    setError(null);
    setSavingRoleUserId(userId);
    try {
      await submitAdminUserRoleUpdate(userId, newRole);
      setEditingUser(null);
      setNewRole('');
      await loadUsers();
    } catch {
      setError('Erro ao atualizar role');
    } finally {
      setSavingRoleUserId(null);
    }
  };

  const removeUserAccount = (u: AdminUser) => setUserToDelete(u);

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setError(null);
    setDeletingUser(true);
    try {
      await submitAdminUserDelete(userToDelete.id);
      await loadUsers();
    } catch {
      setError('Erro ao excluir usuário');
    } finally {
      setDeletingUser(false);
      setUserToDelete(null);
    }
  };

  const toggleUserBillingExempt = async (u: AdminUser) => {
    setError(null);
    setTogglingExemptUserId(u.id);
    try {
      const billingExempt = await submitAdminUserBillingExempt(u);
      setUsers((prev) => prev.map((row) => (row.id === u.id ? { ...row, billingExempt } : row)));
    } catch {
      setError('Erro ao atualizar isenção do usuário');
    } finally {
      setTogglingExemptUserId(null);
    }
  };

  return {
    ...session,
    showUsers, setShowUsers, users, error,
    editingUser, setEditingUser, newRole, setNewRole,
    userToDelete, setUserToDelete, deletingUser, savingRoleUserId, togglingExemptUserId,
    loadUsers, updateUserRole, removeUserAccount, confirmDeleteUser, toggleUserBillingExempt,
  };
}
