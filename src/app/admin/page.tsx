'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import type { AdminUser } from '@/services/adminClient';
import { useAdminPage } from './use-admin-page';
import { useAdminClubs } from './use-admin-clubs';
import { AdminUsersTable } from './admin-users-table';
import { AdminTabNav, type AdminTab } from './admin-tab-nav';
import { AdminLoadingScreen, AdminBackLink } from './admin-dashboard-chrome';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { homeForProfileString } from '@/core/access/home';

const AdminClubsTable = dynamic(() => import('./admin-clubs-table').then((m) => m.AdminClubsTable));
const AdminOperationalSettings = dynamic(() => import('./configuracoes/admin-operational-settings').then((m) => m.AdminOperationalSettings));
const AuditHubPanel = dynamic(() => import('./auditoria/audit-hub-panel').then((m) => m.AuditHubPanel));

export type User = AdminUser;

export default function AdminPage() {
  const {
    router, loading, users, error,
    editingUser, setEditingUser, newRole, setNewRole,
    logoutConfirmOpen, setLogoutConfirmOpen,
    userToDelete, setUserToDelete, deletingUser, savingRoleUserId, togglingExemptUserId,
    endSession, confirmLogout, loadUsers, updateUserRole, removeUserAccount, confirmDeleteUser, toggleUserBillingExempt,
  } = useAdminPage();
  const { clubs, clubsLoading, clubsError, loaded: clubsLoaded, togglingClubId, loadClubs, toggleBillingExempt } = useAdminClubs();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');

  const handleTabChange = (nextTab: AdminTab) => {
    setActiveTab(nextTab);
    if (nextTab === 'users') void loadUsers();
    if (nextTab === 'clubs' && !clubsLoaded) void loadClubs();
  };

  if (loading) return <AdminLoadingScreen />;

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary">
      <DashboardChrome title="Admin Dashboard" onLogout={endSession} maxWidthClass="max-w-7xl" />

      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {error && (
          <div className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">{error}</div>
        )}

        <AdminTabNav tab={activeTab} onTabChange={handleTabChange} />

        {activeTab === 'users' && (
          <AdminUsersTable
            users={users} editingUser={editingUser} newRole={newRole} savingRoleUserId={savingRoleUserId} togglingExemptUserId={togglingExemptUserId}
            setNewRole={setNewRole} setEditingUser={setEditingUser} updateUserRole={updateUserRole}
            removeUserAccount={removeUserAccount} onToggleBillingExempt={toggleUserBillingExempt}
            onRefresh={() => void loadUsers()}
          />
        )}

        {activeTab === 'operational' && <AdminOperationalSettings />}

        {activeTab === 'clubs' && (
          <AdminClubsTable
            clubs={clubs} loading={clubsLoading} error={clubsError}
            togglingClubId={togglingClubId} onToggleBillingExempt={toggleBillingExempt}
          />
        )}

        {activeTab === 'audit' && <AuditHubPanel />}

        <AdminBackLink onBack={() => router.push(homeForProfileString(sessionStorage.getItem('user_role')) as any)} />
      </main>

      <ConfirmAlertDialog
        open={logoutConfirmOpen} title="Sair?" description="Tem certeza que deseja sair?"
        confirmLabel="Sair" onConfirm={confirmLogout} onCancel={() => setLogoutConfirmOpen(false)}
      />

      <ConfirmAlertDialog
        open={userToDelete !== null} title="Excluir usuário?"
        description={userToDelete ? `${userToDelete.name} (${userToDelete.email}) será excluído. Esta ação não pode ser desfeita.` : undefined}
        confirmLabel="Excluir" loadingLabel="Excluindo..." variant="danger" loading={deletingUser}
        onConfirm={confirmDeleteUser} onCancel={() => setUserToDelete(null)}
      />
    </div>
  );
}
