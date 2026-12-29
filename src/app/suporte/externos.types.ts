export interface ExternalAthlete {
  id: string;
  name: string;
  club: string | null;
  city: string | null;
  state: string | null;
  gender: string | null;
  age: number | null;
  rankings: unknown;
  createdAt: string;
  createdByName: string | null;
  createdByEmail: string | null;
  createdByClub?: string | null;
}

export interface ExternalClub {
  club: string;
  city: string;
  state: string;
  status: string | null;
  inSystem: boolean;
}

export interface ExternosData {
  athletes: ExternalAthlete[];
  clubs: ExternalClub[];
  totalAthletes: number;
  totalClubs: number;
}
