import type { AdminClub, AdminUser, AdminUserListResponse } from "./adminClient.types";

export type { AdminClub, AdminUser, AdminUserListResponse };

interface AdminClientConfig {
  baseUrl: string;
}

async function requestJson<T>(
  baseUrl: string,
  endpoint: string,
  options: RequestInit,
  errorMessage: string,
): Promise<T> {
  const response = await fetch(`${baseUrl}${endpoint}`, { cache: "no-store", ...options });
  if (!response.ok) throw new Error(errorMessage);
  return response.json();
}

function createAdminClient(config: AdminClientConfig) {
  const { baseUrl } = config;
  const authHeaders = (token: string | null, json = false): Record<string, string> => ({
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  });

  return {
    listUsers: (token: string | null): Promise<AdminUserListResponse> =>
      requestJson(baseUrl, "/admin/users?limit=200", { headers: { authorization: `Bearer ${token}` } }, "Erro ao carregar usuários"),

    updateUserRole: (userId: string, role: string, token: string | null): Promise<unknown> =>
      requestJson(
        baseUrl,
        `/admin/users/${userId}`,
        { method: "PATCH", headers: { "Content-Type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ role }) },
        "Erro ao atualizar role",
      ),

    deleteUser: (userId: string, token: string | null): Promise<unknown> =>
      requestJson(baseUrl, `/admin/users/${userId}`, { method: "DELETE", headers: { authorization: `Bearer ${token}` } }, "Erro ao excluir usuário"),

    listClubs: (token: string | null): Promise<{ items?: AdminClub[] }> =>
      requestJson(baseUrl, "/admin/clubs", { headers: authHeaders(token) }, "Erro ao carregar clubes e academias"),

    setClubBillingExempt: (clubId: string, billingExempt: boolean, token: string | null): Promise<{ item: AdminClub }> =>
      requestJson(
        baseUrl,
        `/admin/clubs/${clubId}/billing-exempt`,
        { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify({ billingExempt }) },
        "Erro ao atualizar isenção de cobrança",
      ),

    setUserBillingExempt: (userId: string, billingExempt: boolean, token: string | null): Promise<{ item: { id: string; billingExempt: boolean } }> =>
      requestJson(
        baseUrl,
        `/admin/users/${userId}/billing-exempt`,
        { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify({ billingExempt }) },
        "Erro ao atualizar isenção do usuário",
      ),
  };
}

export const adminClient = createAdminClient({ baseUrl: "/api" });
