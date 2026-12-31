export interface RankingEntry {
  category?: string;
  class?: string;
  position: number;
}

export interface Athlete {
  id: string;
  name: string;
  gender?: string;
  age?: number;
  dominance?: string;
  backhand?: string;
  ranking?: number;
  rankings?: Record<string, RankingEntry>;
  club?: string | null;
  city?: string | null;
  state?: string | null;
  clubId?: string | null;
  isAvulso?: boolean;
  isCreatorAvulso?: boolean;
  isSelfPlayer?: boolean;
  identityStatus?: string | null;
  userId?: string | null;
  /** Apelido público (exibido apenas quando o atleta optou pelo pool). */
  nickname?: string | null;
  playerCts?: { ctId: string }[];
  originType?: 'CLUB' | 'COACH' | 'INDEPENDENT' | 'MINOR_PROTECTED';
  originLabel?: string | null;
}