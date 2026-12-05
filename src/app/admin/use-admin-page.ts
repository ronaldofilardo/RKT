'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { adminClient, type AdminUser } from '@/services/adminClient';
import { ensureSessionHydrated, performLogout, redirectToLogin } from '@/lib/auth-client';

/** Estado e ações da página de administração de usuários. */
export function useAdminPage() {
  const router = useRouter();
  const [, setUser] = useState<{ role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUsers, setShowUsers] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [newRole, setNewRole] = useState('');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [togglingExemptUserId, setTogglingExemptUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      const data = await adminClient.listUsers(null);
      setUsers(data.data?.users ?? data.users ?? []);
    } catch {
      setError('Erro ao carregar usuários');
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const isOk = await ensureSessionHydrated(router);
      if (!isOk || !active) return;
      const userRole = sessionStorage.getItem('user_role');
      if (!userRole) { router.push('/login'); return; }
      if (userRole !== 'ADMIN') { router.push('/dashboard'); return; }
      setUser({ role: userRole });
      setLoading(false);
      void loadUsers();
    })();
    return () => { active = false; };
  }, [router, loadUsers]);

  const endSession = () => setLogoutConfirmOpen(true);

  const confirmLogout = async () => {
    setLogoutConfirmOpen(false);
    await performLogout();
    redirectToLogin();
  };

  const updateUserRole = async (userId: string) => {
    if (!newRole) return;
    setError(null);
    try {
      await adminClient.updateUserRole(userId, newRole, null);
      setEditingUser(null);
      setNewRole('');
      await loadUsers();
    } catch {
      setError('Erro ao atualizar role');
    }
  };

  const removeUserAccount = (u: AdminUser) => setUserToDelete(u);

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setError(null);
    setDeletingUser(true);
    try {
      await adminClient.deleteUser(userToDelete.id, null);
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
      const nextExempt = !u.billingExempt;
      const { item } = await adminClient.setUserBillingExempt(u.id, nextExempt, null);
      setUsers((prev) => prev.map((row) => (row.id === u.id ? { ...row, billingExempt: item.billingExempt } : row)));
    } catch {
      setError('Erro ao atualizar isenção do usuário');
    } finally {
      setTogglingExemptUserId(null);
    }
  };

  return {
    router, loading, showUsers, setShowUsers, users, error,
    editingUser, setEditingUser, newRole, setNewRole,
    logoutConfirmOpen, setLogoutConfirmOpen,
    userToDelete, setUserToDelete, deletingUser, togglingExemptUserId,
    endSession, confirmLogout, loadUsers,
    updateUserRole, removeUserAccount, confirmDeleteUser, toggleUserBillingExempt,
  };
}
