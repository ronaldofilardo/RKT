export interface RankingEntry {
  category?: string;
  class?: string;
  position: number;
  juvenilePosition?: number;
}

export interface Athlete {
  id: string;
  name: string;
  nickname?: string | null;
  cpf?: string | null;
  cpfLast2?: string | null;
  user?: { cpf: string; mustChangePassword: boolean } | null;
  gender?: string | null;
  age?: number | null;
  birthDate?: string | null;
  dominance?: string | null;
  backhand?: string | null;
  ranking?: number | null;
  rankings?: Record<string, RankingEntry> | null;
  city?: string | null;
  state?: string | null;
  club?: string | null;
  clubName?: string | null;
  clubRef?: { name?: string | null } | null;
  playerCts?: Array<{ ctId: string; status?: string | null; ct?: { name?: string | null } | null }> | null;
  createdAt?: string | null;
  createdByUserId?: string | null;
  userId?: string | null;
  identityStatus?: string | null;
}
