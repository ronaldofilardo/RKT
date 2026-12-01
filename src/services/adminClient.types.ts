/** Tipos retornados pelas rotas de administração. */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  cpf?: string;
  role: string;
  profile?: string;
  club: string | null;
  createdAt: string;
}

export interface AdminClub {
  id: string;
  name: string;
  slug: string;
  status?: string;
  billingExempt?: boolean;
  cnpj?: string | null;
  legalName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface AdminUserListResponse {
  data?: { users?: AdminUser[] };
  users?: AdminUser[];
}
