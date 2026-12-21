import { adminClient, type AdminUser } from '@/services/adminClient';

export async function fetchAdminUsersList(): Promise<AdminUser[]> {
  const data = await adminClient.listUsers(null);
  return data.data?.users ?? data.users ?? [];
}

export async function submitAdminUserRoleUpdate(userId: string, newRole: string): Promise<void> {
  await adminClient.updateUserRole(userId, newRole, null);
}

export async function submitAdminUserDelete(userId: string): Promise<void> {
  await adminClient.deleteUser(userId, null);
}

export async function submitAdminUserBillingExempt(user: AdminUser): Promise<boolean> {
  const { item } = await adminClient.setUserBillingExempt(user.id, !user.billingExempt, null);
  return item.billingExempt;
}
